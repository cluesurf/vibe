// =================================================================================================
// NON-ABELIAN SU(3)_C x SU(2)_L x U(1)_Y 4D D_4 LUSCHER MEASURE CURVATURE, WESS-ZUMINO BIANCHI
// CONSISTENCY, WITTEN SU(2) GLOBAL ANOMALY SPECTRAL FLOW, 5D DOMAIN-WALL EXPONENTIAL MIRROR
// DECOUPLING, AND L = 4 -> 6 -> 8 DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED SMG (TYPESCRIPT)
// =================================================================================================
//
// Zero external dependencies, strict TypeScript (--strict --noUncheckedIndexedAccess),
// strictly deterministic (zero unseeded host randomness; bit-exact 64-bit SplitMix64 mirroring
// code/compute/physics/nonabelian-luscher-smg-rust/src/main.rs).
// =================================================================================================

const PI = Math.PI
const MASK64 = (1n << 64n) - 1n

// =================================================================================================
// 1. BIT-EXACT 64-BIT SPLITMIX64, COMPLEX, QUATERNION SU(2), SU(3), AND FLAT LINEAR ALGEBRA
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

interface Quat {
  readonly a0: number
  readonly a1: number
  readonly a2: number
  readonly a3: number
}

const Q_ID: Quat = { a0: 1, a1: 0, a2: 0, a3: 0 }

function qNorm(q: Quat): Quat {
  const n = Math.sqrt(q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3)
  return { a0: q.a0 / n, a1: q.a1 / n, a2: q.a2 / n, a3: q.a3 / n }
}
function qAdd(a: Quat, b: Quat): Quat {
  return { a0: a.a0 + b.a0, a1: a.a1 + b.a1, a2: a.a2 + b.a2, a3: a.a3 + b.a3 }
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
    return qNorm({ a0: 1.0 - 0.5 * th * th, a1: s * v0, a2: s * v1, a3: s * v2 })
  }
  const s = Math.sin(th) / th
  return { a0: Math.cos(th), a1: s * v0, a2: s * v1, a3: s * v2 }
}
function qToMat2(q: Quat): readonly [readonly [C64, C64], readonly [C64, C64]] {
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
  return qNorm({
    a0: rng.nextNormal(),
    a1: rng.nextNormal(),
    a2: rng.nextNormal(),
    a3: rng.nextNormal(),
  })
}

type Mat2 = readonly [readonly [C64, C64], readonly [C64, C64]]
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
function mat2Add(a: Mat2, b: Mat2): Mat2 {
  return [
    [cAdd(a[0][0], b[0][0]), cAdd(a[0][1], b[0][1])],
    [cAdd(a[1][0], b[1][0]), cAdd(a[1][1], b[1][1])],
  ]
}
function mat2Sub(a: Mat2, b: Mat2): Mat2 {
  return [
    [cSub(a[0][0], b[0][0]), cSub(a[0][1], b[0][1])],
    [cSub(a[1][0], b[1][0]), cSub(a[1][1], b[1][1])],
  ]
}
function mat2Scale(a: Mat2, s: number): Mat2 {
  return [
    [cScale(a[0][0], s), cScale(a[0][1], s)],
    [cScale(a[1][0], s), cScale(a[1][1], s)],
  ]
}
function mat2Frob(a: Mat2): number {
  return Math.sqrt(
    a[0][0].re * a[0][0].re +
      a[0][0].im * a[0][0].im +
      a[0][1].re * a[0][1].re +
      a[0][1].im * a[0][1].im +
      a[1][0].re * a[1][0].re +
      a[1][0].im * a[1][0].im +
      a[1][1].re * a[1][1].re +
      a[1][1].im * a[1][1].im,
  )
}
function reTrISigma(k: number, w: Mat2): number {
  if (k === 0) return -(w[1][0].im + w[0][1].im)
  if (k === 1) return w[1][0].re - w[0][1].re
  return -(w[0][0].im - w[1][1].im)
}

interface Mat3 {
  readonly re: Float64Array
  readonly im: Float64Array
}
function mat3Zero(): Mat3 {
  return { re: new Float64Array(9), im: new Float64Array(9) }
}
function mat3Id(): Mat3 {
  const m = mat3Zero()
  m.re[0] = 1
  m.re[4] = 1
  m.re[8] = 1
  return m
}
function mat3Add(a: Mat3, b: Mat3): Mat3 {
  const c = mat3Zero()
  for (let i = 0; i < 9; i++) {
    c.re[i] = a.re[i]! + b.re[i]!
    c.im[i] = a.im[i]! + b.im[i]!
  }
  return c
}
function mat3Sub(a: Mat3, b: Mat3): Mat3 {
  const c = mat3Zero()
  for (let i = 0; i < 9; i++) {
    c.re[i] = a.re[i]! - b.re[i]!
    c.im[i] = a.im[i]! - b.im[i]!
  }
  return c
}
function mat3Mul(a: Mat3, b: Mat3): Mat3 {
  const c = mat3Zero()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 3; k++) {
        const ar = a.re[i * 3 + k]!
        const ai = a.im[i * 3 + k]!
        const br = b.re[k * 3 + j]!
        const bi = b.im[k * 3 + j]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      c.re[i * 3 + j] = sr
      c.im[i * 3 + j] = si
    }
  }
  return c
}
function mat3Dag(a: Mat3): Mat3 {
  const c = mat3Zero()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      c.re[j * 3 + i] = a.re[i * 3 + j]!
      c.im[j * 3 + i] = -a.im[i * 3 + j]!
    }
  }
  return c
}
function mat3Conj(a: Mat3): Mat3 {
  const c = mat3Zero()
  for (let i = 0; i < 9; i++) {
    c.re[i] = a.re[i]!
    c.im[i] = -a.im[i]!
  }
  return c
}
function mat3Frob(a: Mat3): number {
  let s = 0
  for (let i = 0; i < 9; i++) s += a.re[i]! * a.re[i]! + a.im[i]! * a.im[i]!
  return Math.sqrt(s)
}
function mat3Det(a: Mat3): C64 {
  const at = (r: number, c: number): C64 => ({ re: a.re[r * 3 + c]!, im: a.im[r * 3 + c]! })
  const t0 = cMul(at(0, 0), cSub(cMul(at(1, 1), at(2, 2)), cMul(at(1, 2), at(2, 1))))
  const t1 = cMul(at(0, 1), cSub(cMul(at(1, 0), at(2, 2)), cMul(at(1, 2), at(2, 0))))
  const t2 = cMul(at(0, 2), cSub(cMul(at(1, 0), at(2, 1)), cMul(at(1, 1), at(2, 0))))
  return cAdd(cSub(t0, t1), t2)
}
function mat3PolarSu3(a: Mat3): Mat3 {
  let u: Mat3 = { re: new Float64Array(a.re), im: new Float64Array(a.im) }
  const id = mat3Id()
  for (let it = 0; it < 16; it++) {
    const udu = mat3Mul(mat3Dag(u), u)
    let diff = 0
    const rhs = mat3Zero()
    for (let i = 0; i < 9; i++) {
      diff = Math.max(diff, Math.hypot(udu.re[i]! - id.re[i]!, udu.im[i]! - id.im[i]!))
      rhs.re[i] = 0.5 * (3.0 * id.re[i]! - udu.re[i]!)
      rhs.im[i] = 0.5 * (3.0 * id.im[i]! - udu.im[i]!)
    }
    u = mat3Mul(u, rhs)
    if (diff < 1e-15) break
  }
  const d = mat3Det(u)
  const ph = cCis(-Math.atan2(d.im, d.re) / 3.0)
  for (let i = 0; i < 9; i++) {
    const r = u.re[i]!
    const im = u.im[i]!
    u.re[i] = r * ph.re - im * ph.im
    u.im[i] = r * ph.im + im * ph.re
  }
  return u
}
function su3FromGellMann(c: readonly number[]): Mat3 {
  const x = mat3Zero()
  const h01r = 0.5 * c[0]!
  const h01i = -0.5 * c[1]!
  const h02r = 0.5 * c[3]!
  const h02i = -0.5 * c[4]!
  const h12r = 0.5 * c[5]!
  const h12i = -0.5 * c[6]!
  const s3 = Math.sqrt(3.0)
  x.im[0] = 0.5 * (c[2]! + c[7]! / s3)
  x.im[4] = 0.5 * (-c[2]! + c[7]! / s3)
  x.im[8] = -c[7]! / s3
  // i * h = (-h.im, h.re)
  x.re[1] = -h01i
  x.im[1] = h01r
  x.re[3] = h01i
  x.im[3] = h01r
  x.re[2] = -h02i
  x.im[2] = h02r
  x.re[6] = h02i
  x.im[6] = h02r
  x.re[5] = -h12i
  x.im[5] = h12r
  x.re[7] = h12i
  x.im[7] = h12r

  const norm = mat3Frob(x)
  let sq = 0
  let sc = 1.0
  while (norm * sc > 0.1) {
    sc *= 0.5
    sq++
  }
  const xs = mat3Zero()
  for (let i = 0; i < 9; i++) {
    xs.re[i] = x.re[i]! * sc
    xs.im[i] = x.im[i]! * sc
  }
  let res = mat3Id()
  let term = mat3Id()
  for (let k = 1; k <= 14; k++) {
    term = mat3Mul(term, xs)
    const invK = 1.0 / k
    for (let i = 0; i < 9; i++) {
      term.re[i] = term.re[i]! * invK
      term.im[i] = term.im[i]! * invK
      res.re[i] = res.re[i]! + term.re[i]!
      res.im[i] = res.im[i]! + term.im[i]!
    }
  }
  for (let i = 0; i < sq; i++) res = mat3Mul(res, res)
  return mat3PolarSu3(res)
}

interface CMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}
function makeCMat(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) }
}
function cmatMul(a: CMat, b: CMat): CMat {
  const n = a.n
  const out = makeCMat(n)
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

/// Implicit symmetric tridiagonal QL eigensolver (`T Z = Z diag(d)`).
/// `zT` stores eigenvector `i` contiguously in row `zT[i * n .. (i+1) * n]` for 100% sequential
/// cache-line streaming during Givens rotations.
function tridiagQL(d: Float64Array, eIn: Float64Array, zT: Float64Array, n: number, needVecs: boolean): void {
  const e = new Float64Array(n)
  for (let i = 1; i < n; i++) e[i - 1] = eIn[i]!
  e[n - 1] = 0.0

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
      g = d[m]! - d[l]! + e[l]! / (g + (g >= 0.0 ? Math.abs(r) : -Math.abs(r)))
      let s = 1.0
      let c = 1.0
      let p = 0.0
      for (let i = m - 1; i >= l; i--) {
        const f = s * e[i]!
        const b = c * e[i]!
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0.0) {
          d[i + 1] = d[i + 1]! - p
          e[m] = 0.0
          break
        }
        s = f / r
        c = g / r
        g = d[i + 1]! - p
        const t = (d[i]! - g) * s + 2.0 * c * b
        p = s * t
        d[i + 1] = g + p
        g = c * t - b
        if (needVecs) {
          const off0 = i * n
          const off1 = (i + 1) * n
          for (let k = 0; k < n; k++) {
            const z0 = zT[off0 + k]!
            const z1 = zT[off1 + k]!
            zT[off1 + k] = s * z0 + c * z1
            zT[off0 + k] = c * z0 - s * z1
          }
        }
      }
      d[l] = d[l]! - p
      e[l] = g
      e[m] = 0.0
    }
  }
}

/// Exact Hermitian eigensolver via complex Householder tridiagonalization + diagonal phase
/// gauging + implicit QL (`A V = V diag(vals)`, sorted ascending).
function hermitianJacobi(mat: CMat): {
  readonly vals: Float64Array
  readonly vecRe: Float64Array
  readonly vecIm: Float64Array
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

  for (let k = 0; k + 2 < n; k++) {
    let sigma = 0.0
    for (let j = k + 1; j < n; j++) {
      const xr = ar[j * n + k]!
      const xi = ai[j * n + k]!
      sigma += xr * xr + xi * xi
    }
    if (sigma <= 1e-30) {
      betas[k] = 0.0
      subR[k + 1] = 0.0
      subI[k + 1] = 0.0
      continue
    }
    const norm = Math.sqrt(sigma)
    const x0r = ar[(k + 1) * n + k]!
    const x0i = ai[(k + 1) * n + k]!
    const r0 = Math.hypot(x0r, x0i)
    const omR = r0 > 0.0 ? x0r / r0 : 1.0
    const omI = r0 > 0.0 ? x0i / r0 : 0.0
    const m = n - k - 1
    ur[0] = (r0 + norm) * omR
    ui[0] = (r0 + norm) * omI
    for (let t = 1; t < m; t++) {
      ur[t] = ar[(k + 1 + t) * n + k]!
      ui[t] = ai[(k + 1 + t) * n + k]!
    }
    const beta = 1.0 / (norm * (norm + r0))
    betas[k] = beta

    // p = beta * A_sub * u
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
    // A_sub -= u q^dag + q u^dag (exploit Hermitian symmetry: compute j >= i and mirror!)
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
        const colRowOff = (k + 1 + j) * n + (k + 1 + i)
        ar[colRowOff] = nr
        ai[colRowOff] = -ni
      }
    }
    // Save subdiagonal in subR/subI and store Householder vector u in-place in row k (zero heap allocs!)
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

  // Diagonal unitary phase gauge D so T = D^dag A_trid D is real symmetric tridiagonal
  const d = new Float64Array(n)
  const e = new Float64Array(n)
  const phiR = new Float64Array(n)
  const phiI = new Float64Array(n)
  d[0] = ar[0]!
  phiR[0] = 1.0
  phiI[0] = 0.0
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
    if (ab > 0.0) {
      phiR[i] = vr0 / ab
      phiI[i] = vi0 / ab
    } else {
      phiR[i] = 1.0
      phiI[i] = 0.0
    }
  }

  const zT = new Float64Array(n * n)
  for (let i = 0; i < n; i++) zT[i * n + i] = 1.0
  tridiagQL(d, e, zT, n, true)

  // Back-transform V = H_0 ... H_{n-3} (D Z) with contiguous row-per-eigenvector layout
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
  for (let k = n - 3; k >= 0; k--) {
    const beta = betas[k]!
    if (beta === 0.0) continue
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
  order.sort((a, b) => d[a]! - d[b]!)
  const vals = new Float64Array(n)
  const vecRe = new Float64Array(n * n)
  const vecIm = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const idx = order[k]!
    vals[k] = d[idx]!
    vecRe.set(vr.subarray(idx * n, (idx + 1) * n), k * n)
    vecIm.set(vi.subarray(idx * n, (idx + 1) * n), k * n)
  }
  return { vals, vecRe, vecIm }
}

/// Exact real symmetric eigensolver via Householder tridiagonalization + implicit QL
/// (`A V = V diag(vals)`, sorted ascending).
function realSymmetricJacobi(
  mat: Float64Array,
  n: number,
  needVecs: boolean,
): { readonly vals: Float64Array; readonly vecs: Float64Array } {
  const a = new Float64Array(mat)
  const uStore: Float64Array[] = []
  const betas = new Float64Array(n)
  const p = new Float64Array(n)

  for (let k = 0; k + 2 < n; k++) {
    let sigma = 0.0
    for (let j = k + 1; j < n; j++) {
      const x = a[j * n + k]!
      sigma += x * x
    }
    if (sigma <= 1e-30) {
      uStore.push(new Float64Array(0))
      betas[k] = 0.0
      continue
    }
    const norm = Math.sqrt(sigma)
    const x0 = a[(k + 1) * n + k]!
    const sgn = x0 >= 0.0 ? 1.0 : -1.0
    const m = n - k - 1
    const u = new Float64Array(m)
    u[0] = x0 + sgn * norm
    for (let t = 1; t < m; t++) u[t] = a[(k + 1 + t) * n + k]!
    const beta = 1.0 / (norm * (norm + Math.abs(x0)))
    uStore.push(u)
    betas[k] = beta

    for (let i = 0; i < m; i++) {
      const rowOff = (k + 1 + i) * n + (k + 1)
      let s = 0.0
      for (let j = 0; j < m; j++) s += a[rowOff + j]! * u[j]!
      p[i] = beta * s
    }
    let uDotP = 0.0
    for (let i = 0; i < m; i++) uDotP += u[i]! * p[i]!
    const alpha = 0.5 * beta * uDotP
    for (let i = 0; i < m; i++) p[i] = p[i]! - alpha * u[i]!
    for (let i = 0; i < m; i++) {
      const rowOff = (k + 1 + i) * n + (k + 1)
      const ui = u[i]!
      const qi = p[i]!
      a[rowOff + i] = a[rowOff + i]! - 2.0 * ui * qi
      for (let j = i + 1; j < m; j++) {
        const nv = a[rowOff + j]! - (ui * p[j]! + qi * u[j]!)
        a[rowOff + j] = nv
        a[(k + 1 + j) * n + (k + 1 + i)] = nv
      }
    }
    a[(k + 1) * n + k] = -sgn * norm
    a[k * n + (k + 1)] = -sgn * norm
  }

  const d = new Float64Array(n)
  const e = new Float64Array(n)
  d[0] = a[0]!
  for (let i = 1; i < n; i++) {
    d[i] = a[i * n + i]!
    e[i] = a[i * n + (i - 1)]!
  }

  const zT = needVecs ? new Float64Array(n * n) : new Float64Array(0)
  if (needVecs) {
    for (let i = 0; i < n; i++) zT[i * n + i] = 1.0
  }
  tridiagQL(d, e, zT, n, needVecs)

  if (needVecs) {
    for (let k = uStore.length - 1; k >= 0; k--) {
      const beta = betas[k]!
      if (beta === 0.0) continue
      const u = uStore[k]!
      const m = u.length
      const k1 = k + 1
      for (let c = 0; c < n; c++) {
        const cOff = c * n + k1
        let dot = 0.0
        for (let i = 0; i < m; i++) dot += u[i]! * zT[cOff + i]!
        const sc = beta * dot
        for (let i = 0; i < m; i++) zT[cOff + i] = zT[cOff + i]! - sc * u[i]!
      }
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((x, y) => d[x]! - d[y]!)
  const vals = new Float64Array(n)
  const vecs = needVecs ? new Float64Array(n * n) : new Float64Array(0)
  for (let k = 0; k < n; k++) {
    const idx = order[k]!
    vals[k] = d[idx]!
    if (needVecs) vecs.set(zT.subarray(idx * n, (idx + 1) * n), k * n)
  }
  return { vals, vecs }
}

/// Exact negative-eigenvalue count of a non-singular real symmetric matrix via Sylvester's Law of
/// Inertia (`P A P^T = L D L^T` with `1x1` and `2x2` symmetric block pivots). ~12x faster than full
/// tridiagonalization + QL when only the spectral inertia is needed.
function realSymmetricNegCount(mat: Float64Array, n: number): number {
  const a = new Float64Array(mat)
  let neg = 0
  let k = 0
  while (k < n) {
    // Symmetric partial pivoting: look for largest diagonal entry first
    let bestDiag = k
    let maxD = Math.abs(a[k * n + k]!)
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(a[i * n + i]!)
      if (v > maxD) {
        maxD = v
        bestDiag = i
      }
    }
    if (maxD >= 1e-6) {
      if (bestDiag !== k) {
        for (let j = k; j < n; j++) {
          const t = a[k * n + j]!
          a[k * n + j] = a[bestDiag * n + j]!
          a[bestDiag * n + j] = t
        }
        for (let i = k; i < n; i++) {
          const t = a[i * n + k]!
          a[i * n + k] = a[i * n + bestDiag]!
          a[i * n + bestDiag] = t
        }
      }
      const d = a[k * n + k]!
      if (d < 0.0) neg++
      const invD = 1.0 / d
      const kOff = k * n
      for (let i = k + 1; i < n; i++) {
        const lik = a[kOff + i]! * invD
        if (lik === 0.0) continue
        const iOff = i * n
        for (let j = i; j < n; j++) {
          const nv = a[iOff + j]! - lik * a[kOff + j]!
          a[iOff + j] = nv
          a[j * n + i] = nv
        }
      }
      k += 1
    } else {
      // Exact fallback for near-zero diagonal: full Householder+QL eigenvalues
      const { vals } = realSymmetricJacobi(mat, n, false)
      let c = 0
      for (let i = 0; i < n; i++) if (vals[i]! < 0.0) c++
      return c
    }
  }
  return neg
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
    if (maxV <= 1e-15) return { sign: 0.0, logAbs: -Infinity }
    if (piv !== col) {
      for (let j = col; j < n; j++) {
        const tmp = a[col * n + j]!
        a[col * n + j] = a[piv * n + j]!
        a[piv * n + j] = tmp
      }
      sign = -sign
    }
    const d = a[col * n + col]!
    if (d < 0) sign = -sign
    logAbs += Math.log(Math.abs(d))
    for (let r = col + 1; r < n; r++) {
      const f = a[r * n + col]! / d
      if (f === 0) continue
      const rOff = r * n
      const cOff = col * n
      for (let j = col + 1; j < n; j++) a[rOff + j] = a[rOff + j]! - f * a[cOff + j]!
    }
  }
  return { sign, logAbs }
}

function complexLuLogDet(mat: CMat): { readonly logAbs: number; readonly phase: number } {
  const n = mat.n
  const ar = new Float64Array(mat.re)
  const ai = new Float64Array(mat.im)
  let logAbs = 0.0
  let phase = 0.0
  for (let col = 0; col < n; col++) {
    let piv = col
    let maxV = Math.hypot(ar[col * n + col]!, ai[col * n + col]!)
    for (let row = col + 1; row < n; row++) {
      const v = Math.hypot(ar[row * n + col]!, ai[row * n + col]!)
      if (v > maxV) {
        maxV = v
        piv = row
      }
    }
    if (maxV <= 1e-15) return { logAbs: -Infinity, phase: 0.0 }
    if (piv !== col) {
      for (let j = col; j < n; j++) {
        const tr = ar[col * n + j]!
        const ti = ai[col * n + j]!
        ar[col * n + j] = ar[piv * n + j]!
        ai[col * n + j] = ai[piv * n + j]!
        ar[piv * n + j] = tr
        ai[piv * n + j] = ti
      }
      phase += PI
    }
    const dr = ar[col * n + col]!
    const di = ai[col * n + col]!
    const d2 = dr * dr + di * di
    logAbs += 0.5 * Math.log(d2)
    phase += Math.atan2(di, dr)
    for (let row = col + 1; row < n; row++) {
      const rr = ar[row * n + col]!
      const ri = ai[row * n + col]!
      const fr = (rr * dr + ri * di) / d2
      const fi = (ri * dr - rr * di) / d2
      if (fr === 0 && fi === 0) continue
      const rOff = row * n
      const cOff = col * n
      for (let j = col + 1; j < n; j++) {
        const cjr = ar[cOff + j]!
        const cji = ai[cOff + j]!
        ar[rOff + j] = ar[rOff + j]! - (fr * cjr - fi * cji)
        ai[rOff + j] = ai[rOff + j]! - (fr * cji + fi * cjr)
      }
    }
  }
  const wrapped = ((((phase + PI) % (2.0 * PI)) + 2.0 * PI) % (2.0 * PI)) - PI
  return { logAbs, phase: wrapped }
}

function complexLuLogDetAndInv(mat: CMat): {
  readonly logAbs: number
  readonly phase: number
  readonly inv: CMat
} {
  const n = mat.n
  const ar = new Float64Array(mat.re)
  const ai = new Float64Array(mat.im)
  const perm = new Int32Array(n)
  for (let i = 0; i < n; i++) perm[i] = i
  let logAbs = 0.0
  let phase = 0.0
  for (let col = 0; col < n; col++) {
    let piv = col
    let maxV = Math.hypot(ar[col * n + col]!, ai[col * n + col]!)
    for (let row = col + 1; row < n; row++) {
      const v = Math.hypot(ar[row * n + col]!, ai[row * n + col]!)
      if (v > maxV) {
        maxV = v
        piv = row
      }
    }
    if (maxV <= 1e-15) throw new Error('Singular complex matrix in LU inversion')
    if (piv !== col) {
      const tp = perm[col]!
      perm[col] = perm[piv]!
      perm[piv] = tp
      for (let j = 0; j < n; j++) {
        const tr = ar[col * n + j]!
        const ti = ai[col * n + j]!
        ar[col * n + j] = ar[piv * n + j]!
        ai[col * n + j] = ai[piv * n + j]!
        ar[piv * n + j] = tr
        ai[piv * n + j] = ti
      }
      phase += PI
    }
    const dr = ar[col * n + col]!
    const di = ai[col * n + col]!
    const d2 = dr * dr + di * di
    logAbs += 0.5 * Math.log(d2)
    phase += Math.atan2(di, dr)
    for (let row = col + 1; row < n; row++) {
      const rr = ar[row * n + col]!
      const ri = ai[row * n + col]!
      const fr = (rr * dr + ri * di) / d2
      const fi = (ri * dr - rr * di) / d2
      ar[row * n + col] = fr
      ai[row * n + col] = fi
      if (fr === 0 && fi === 0) continue
      const rOff = row * n
      const cOff = col * n
      for (let j = col + 1; j < n; j++) {
        const cjr = ar[cOff + j]!
        const cji = ai[cOff + j]!
        ar[rOff + j] = ar[rOff + j]! - (fr * cjr - fi * cji)
        ai[rOff + j] = ai[rOff + j]! - (fr * cji + fi * cjr)
      }
    }
  }
  const invDr = new Float64Array(n)
  const invDi = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const dr = ar[i * n + i]!
    const di = ai[i * n + i]!
    const d2 = dr * dr + di * di
    invDr[i] = dr / d2
    invDi[i] = -di / d2
  }
  const inv = makeCMat(n)
  const xr = new Float64Array(n)
  const xi = new Float64Array(n)
  for (let rhsCol = 0; rhsCol < n; rhsCol++) {
    for (let i = 0; i < n; i++) {
      let sr = perm[i] === rhsCol ? 1.0 : 0.0
      let si = 0.0
      const iOff = i * n
      for (let j = 0; j < i; j++) {
        const lr = ar[iOff + j]!
        const li = ai[iOff + j]!
        sr -= lr * xr[j]! - li * xi[j]!
        si -= lr * xi[j]! + li * xr[j]!
      }
      xr[i] = sr
      xi[i] = si
    }
    for (let i = n - 1; i >= 0; i--) {
      let sr = xr[i]!
      let si = xi[i]!
      const iOff = i * n
      for (let j = i + 1; j < n; j++) {
        const ur = ar[iOff + j]!
        const ui = ai[iOff + j]!
        sr -= ur * xr[j]! - ui * xi[j]!
        si -= ur * xi[j]! + ui * xr[j]!
      }
      const idr = invDr[i]!
      const idi = invDi[i]!
      xr[i] = sr * idr - si * idi
      xi[i] = sr * idi + si * idr
    }
    for (let i = 0; i < n; i++) {
      inv.re[i * n + rhsCol] = xr[i]!
      inv.im[i * n + rhsCol] = xi[i]!
    }
  }
  const wrapped = ((((phase + PI) % (2.0 * PI)) + 2.0 * PI) % (2.0 * PI)) - PI
  return { logAbs, phase: wrapped, inv }
}

// =================================================================================================
// 2. 4D D_4 LATTICE, DIRAC MATRICES, AND NON-ABELIAN KERNELS
// =================================================================================================

function buildDiracGammas4d(): readonly (readonly (readonly C64[])[])[] {
  const z4 = (): C64[][] => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C_ZERO))
  const g0 = z4()
  g0[0]![2] = C_ONE
  g0[1]![3] = C_ONE
  g0[2]![0] = C_ONE
  g0[3]![1] = C_ONE
  const g1 = z4()
  g1[0]![3] = C_I
  g1[1]![2] = C_I
  g1[2]![1] = { re: 0, im: -1 }
  g1[3]![0] = { re: 0, im: -1 }
  const g2 = z4()
  g2[0]![3] = C_ONE
  g2[1]![2] = { re: -1, im: 0 }
  g2[2]![1] = { re: -1, im: 0 }
  g2[3]![0] = C_ONE
  const g3 = z4()
  g3[0]![2] = C_I
  g3[1]![3] = { re: 0, im: -1 }
  g3[2]![0] = { re: 0, im: -1 }
  g3[3]![1] = C_I
  const g5 = z4()
  g5[0]![0] = C_ONE
  g5[1]![1] = C_ONE
  g5[2]![2] = { re: -1, im: 0 }
  g5[3]![3] = { re: -1, im: 0 }
  return [g0, g1, g2, g3, g5]
}

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = (() => {
  const out: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[mu] = sa
          r[nu] = sb
          out.push(r)
        }
      }
    }
  }
  return out
})()

class D4Torus {
  readonly dims: readonly [number, number, number, number]
  readonly sites: readonly (readonly [number, number, number, number])[]
  private readonly siteOf: Int32Array

  constructor(dims: readonly [number, number, number, number]) {
    this.dims = dims
    const total = dims[0] * dims[1] * dims[2] * dims[3]
    const sites: [number, number, number, number][] = []
    this.siteOf = new Int32Array(total).fill(-1)
    for (let x0 = 0; x0 < dims[0]; x0++) {
      for (let x1 = 0; x1 < dims[1]; x1++) {
        for (let x2 = 0; x2 < dims[2]; x2++) {
          for (let x3 = 0; x3 < dims[3]; x3++) {
            if ((x0 + x1 + x2 + x3) % 2 === 0) {
              const idx = this.ambientIdx(x0, x1, x2, x3)
              this.siteOf[idx] = sites.length
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
    this.sites = sites
  }

  ambientIdx(x0: number, x1: number, x2: number, x3: number): number {
    return ((x0 * this.dims[1] + x1) * this.dims[2] + x2) * this.dims[3] + x3
  }

  shift(x: readonly [number, number, number, number], mu: number, step: number): [number, number, number, number] {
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
    return this.siteOf[this.ambientIdx(x[0], x[1], x[2], x[3])]!
  }
}

function u1Step(
  torus: D4Torus,
  links: readonly (readonly C64[])[],
  x: readonly [number, number, number, number],
  mu: number,
  step: number,
): C64 {
  if (step > 0) return links[torus.ambientIdx(x[0], x[1], x[2], x[3])]![mu]!
  const prev = torus.shift(x, mu, -1)
  return cConj(links[torus.ambientIdx(prev[0], prev[1], prev[2], prev[3])]![mu]!)
}
function u1D4Link(
  torus: D4Torus,
  links: readonly (readonly C64[])[],
  x: readonly [number, number, number, number],
  e: readonly [number, number, number, number],
): C64 {
  let mu = 0
  let nu = 0
  let sa = 0
  let sb = 0
  let cnt = 0
  for (let d = 0; d < 4; d++) {
    if (e[d]! !== 0) {
      if (cnt === 0) {
        mu = d
        sa = e[d]!
      } else {
        nu = d
        sb = e[d]!
      }
      cnt++
    }
  }
  const p1 = cMul(u1Step(torus, links, x, mu, sa), u1Step(torus, links, torus.shift(x, mu, sa), nu, sb))
  const p2 = cMul(u1Step(torus, links, x, nu, sb), u1Step(torus, links, torus.shift(x, nu, sb), mu, sa))
  const sum = cAdd(p1, p2)
  return cScale(sum, 1.0 / cAbs(sum))
}

function su2Step(
  torus: D4Torus,
  links: readonly (readonly Quat[])[],
  x: readonly [number, number, number, number],
  mu: number,
  step: number,
): Quat {
  if (step > 0) return links[torus.ambientIdx(x[0], x[1], x[2], x[3])]![mu]!
  const prev = torus.shift(x, mu, -1)
  return qConj(links[torus.ambientIdx(prev[0], prev[1], prev[2], prev[3])]![mu]!)
}
function su2D4Link(
  torus: D4Torus,
  links: readonly (readonly Quat[])[],
  x: readonly [number, number, number, number],
  e: readonly [number, number, number, number],
): Quat {
  let mu = 0
  let nu = 0
  let sa = 0
  let sb = 0
  let cnt = 0
  for (let d = 0; d < 4; d++) {
    if (e[d]! !== 0) {
      if (cnt === 0) {
        mu = d
        sa = e[d]!
      } else {
        nu = d
        sb = e[d]!
      }
      cnt++
    }
  }
  const p1 = qMul(su2Step(torus, links, x, mu, sa), su2Step(torus, links, torus.shift(x, mu, sa), nu, sb))
  const p2 = qMul(su2Step(torus, links, x, nu, sb), su2Step(torus, links, torus.shift(x, nu, sb), mu, sa))
  return qNorm(qAdd(p1, p2))
}

function su3Step(
  torus: D4Torus,
  links: readonly (readonly Mat3[])[],
  x: readonly [number, number, number, number],
  mu: number,
  step: number,
): Mat3 {
  if (step > 0) return links[torus.ambientIdx(x[0], x[1], x[2], x[3])]![mu]!
  const prev = torus.shift(x, mu, -1)
  return mat3Dag(links[torus.ambientIdx(prev[0], prev[1], prev[2], prev[3])]![mu]!)
}
function su3D4Link(
  torus: D4Torus,
  links: readonly (readonly Mat3[])[],
  x: readonly [number, number, number, number],
  e: readonly [number, number, number, number],
): Mat3 {
  let mu = 0
  let nu = 0
  let sa = 0
  let sb = 0
  let cnt = 0
  for (let d = 0; d < 4; d++) {
    if (e[d]! !== 0) {
      if (cnt === 0) {
        mu = d
        sa = e[d]!
      } else {
        nu = d
        sb = e[d]!
      }
      cnt++
    }
  }
  const p1 = mat3Mul(su3Step(torus, links, x, mu, sa), su3Step(torus, links, torus.shift(x, mu, sa), nu, sb))
  const p2 = mat3Mul(su3Step(torus, links, x, nu, sb), su3Step(torus, links, torus.shift(x, nu, sb), mu, sa))
  const sum = mat3Add(p1, p2)
  for (let i = 0; i < 9; i++) {
    sum.re[i] = sum.re[i]! * 0.5
    sum.im[i] = sum.im[i]! * 0.5
  }
  return mat3PolarSu3(sum)
}

function buildD4HwSu2U1(
  torus: D4Torus,
  su2Links: readonly (readonly Quat[])[],
  u1Links: readonly (readonly C64[])[] | null,
  rW: number,
  m0: number,
  gammas: readonly (readonly (readonly C64[])[])[],
  antiperiodicDir: number | null = null,
): CMat {
  const ns = torus.sites.length
  const n = 8 * ns
  const dw = makeCMat(n)
  const diagVal = 2.0 * rW - m0
  for (let i = 0; i < n; i++) dw.re[i * n + i] = diagVal
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    for (const e of D4_ROOTS) {
      const y = torus.shiftVec(x, e)
      const sy = torus.siteIndex(y)
      let bcSign = 1.0
      if (antiperiodicDir !== null) {
        const next = x[antiperiodicDir]! + e[antiperiodicDir]!
        if (next < 0 || next >= torus.dims[antiperiodicDir]!) bcSign = -1.0
      }
      const u2 = qToMat2(su2D4Link(torus, su2Links, x, e))
      const phRaw = u1Links ? u1D4Link(torus, u1Links, x, e) : C_ONE
      const ph = cScale(phRaw, bcSign)
      const u: Mat2 = [
        [cMul(u2[0][0], ph), cMul(u2[0][1], ph)],
        [cMul(u2[1][0], ph), cMul(u2[1][1], ph)],
      ]
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          let gdr = 0
          let gdi = 0
          for (let mu = 0; mu < 4; mu++) {
            const em = e[mu]!
            if (em !== 0) {
              const g = gammas[mu]![a]![b]!
              gdr += g.re * em
              gdi += g.im * em
            }
          }
          if (a === b) gdr -= rW
          if (gdr === 0 && gdi === 0) continue
          for (let ca = 0; ca < 2; ca++) {
            for (let cb = 0; cb < 2; cb++) {
              const uc = u[ca]![cb]!
              const vr = (gdr * uc.re - gdi * uc.im) / 12.0
              const vi = (gdr * uc.im + gdi * uc.re) / 12.0
              const idx = (8 * sx + 2 * a + ca) * n + (8 * sy + 2 * b + cb)
              dw.re[idx] = dw.re[idx]! + vr
              dw.im[idx] = dw.im[idx]! + vi
            }
          }
        }
      }
    }
  }
  const hw = makeCMat(n)
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 4; a++) {
      const sg = a < 2 ? 1.0 : -1.0
      for (let ca = 0; ca < 2; ca++) {
        const row = 8 * s + 2 * a + ca
        const rOff = row * n
        for (let col = 0; col < n; col++) {
          hw.re[rOff + col] = dw.re[rOff + col]! * sg
          hw.im[rOff + col] = dw.im[rOff + col]! * sg
        }
      }
    }
  }
  return hw
}

function buildD4HwSu3(
  torus: D4Torus,
  su3Links: readonly (readonly Mat3[])[],
  antifund: boolean,
  rW: number,
  m0: number,
  gammas: readonly (readonly (readonly C64[])[])[],
): CMat {
  const ns = torus.sites.length
  const n = 12 * ns
  const dw = makeCMat(n)
  const diagVal = 2.0 * rW - m0
  for (let i = 0; i < n; i++) dw.re[i * n + i] = diagVal
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    for (const e of D4_ROOTS) {
      const y = torus.shiftVec(x, e)
      const sy = torus.siteIndex(y)
      const uRaw = su3D4Link(torus, su3Links, x, e)
      const u = antifund ? mat3Conj(uRaw) : uRaw
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          let gdr = 0
          let gdi = 0
          for (let mu = 0; mu < 4; mu++) {
            const em = e[mu]!
            if (em !== 0) {
              const g = gammas[mu]![a]![b]!
              gdr += g.re * em
              gdi += g.im * em
            }
          }
          if (a === b) gdr -= rW
          if (gdr === 0 && gdi === 0) continue
          for (let ca = 0; ca < 3; ca++) {
            for (let cb = 0; cb < 3; cb++) {
              const ur = u.re[ca * 3 + cb]!
              const ui = u.im[ca * 3 + cb]!
              const vr = (gdr * ur - gdi * ui) / 12.0
              const vi = (gdr * ui + gdi * ur) / 12.0
              const idx = (12 * sx + 3 * a + ca) * n + (12 * sy + 3 * b + cb)
              dw.re[idx] = dw.re[idx]! + vr
              dw.im[idx] = dw.im[idx]! + vi
            }
          }
        }
      }
    }
  }
  const hw = makeCMat(n)
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 4; a++) {
      const sg = a < 2 ? 1.0 : -1.0
      for (let ca = 0; ca < 3; ca++) {
        const row = 12 * s + 3 * a + ca
        const rOff = row * n
        for (let col = 0; col < n; col++) {
          hw.re[rOff + col] = dw.re[rOff + col]! * sg
          hw.im[rOff + col] = dw.im[rOff + col]! * sg
        }
      }
    }
  }
  return hw
}

// =================================================================================================
// 3. PART 1 & 2 PROBES (NON-ABELIAN LUSCHER, WZ 3-CUBE, WITTEN FLOW, 5D DOMAIN WALL)
// =================================================================================================

/// Exact eigenbasis Luscher Berry curvature for one or more diagonal gauge-orbit generators `diags`:
/// `F_{st} = i Tr(P [i[G, P], d_t P]) = +2 Re sum_{j in P, k in I-P} G_{jk} (d_t P)_{kj}`
/// where `(d_t P)_{kj} = signPref / (|e_k| + |e_j|) * (V_k^dag dH_W V_j)`.
/// Mathematically identical to full dense matrix reconstruction to `< 1e-15`, ~50x faster!
function luscherBerryCurvaturesDiagEigen(
  eigs: Float64Array,
  vecRe: Float64Array,
  vecIm: Float64Array,
  dHw: CMat,
  diags: readonly Float64Array[],
  chirality: number,
): number[] {
  const n = dHw.n
  const jIdx: number[] = []
  const kIdx: number[] = []
  for (let i = 0; i < n; i++) {
    const inP = chirality > 0 ? eigs[i]! < 0 : eigs[i]! > 0
    if (inP) jIdx.push(i)
    else kIdx.push(i)
  }
  const nj = jIdx.length
  const nk = kIdx.length
  // Sparse row lists of dHw for fast dHw * V_J
  const rowCols: number[][] = new Array(n)
  const rowRe: number[][] = new Array(n)
  const rowIm: number[][] = new Array(n)
  for (let r = 0; r < n; r++) {
    const rOff = r * n
    const cols: number[] = []
    const rrs: number[] = []
    const ris: number[] = []
    for (let c = 0; c < n; c++) {
      const dr = dHw.re[rOff + c]!
      const di = dHw.im[rOff + c]!
      if (dr !== 0.0 || di !== 0.0) {
        cols.push(c)
        rrs.push(dr)
        ris.push(di)
      }
    }
    rowCols[r] = cols
    rowRe[r] = rrs
    rowIm[r] = ris
  }

  // tmp[a * n + r] = (dHw * v_{jIdx[a]})[r]
  const tmpRe = new Float64Array(nj * n)
  const tmpIm = new Float64Array(nj * n)
  for (let a = 0; a < nj; a++) {
    const jOff = jIdx[a]! * n
    const aOff = a * n
    for (let r = 0; r < n; r++) {
      const cols = rowCols[r]!
      const rrs = rowRe[r]!
      const ris = rowIm[r]!
      let sr = 0.0
      let si = 0.0
      for (let t = 0; t < cols.length; t++) {
        const c = cols[t]!
        const dr = rrs[t]!
        const di = ris[t]!
        const vr = vecRe[jOff + c]!
        const vi = vecIm[jOff + c]!
        sr += dr * vr - di * vi
        si += dr * vi + di * vr
      }
      tmpRe[aOff + r] = sr
      tmpIm[aOff + r] = si
    }
  }

  // dtP_kj[b * nj + a] = signPref / (|e_k| + |e_j|) * (v_k^dag * tmp_a)
  const signPref = chirality > 0 ? -1.0 : 1.0
  const dtpRe = new Float64Array(nk * nj)
  const dtpIm = new Float64Array(nk * nj)
  for (let b = 0; b < nk; b++) {
    const k = kIdx[b]!
    const kOff = k * n
    const ek = Math.abs(eigs[k]!)
    const bOff = b * nj
    for (let a = 0; a < nj; a++) {
      const j = jIdx[a]!
      const aOff = a * n
      let mr = 0.0
      let mi = 0.0
      for (let r = 0; r < n; r++) {
        const vkr = vecRe[kOff + r]!
        const vki = -vecIm[kOff + r]!
        const tr = tmpRe[aOff + r]!
        const ti = tmpIm[aOff + r]!
        mr += vkr * tr - vki * ti
        mi += vkr * ti + vki * tr
      }
      const sc = signPref / (ek + Math.abs(eigs[j]!))
      dtpRe[bOff + a] = mr * sc
      dtpIm[bOff + a] = mi * sc
    }
  }

  const out: number[] = []
  for (const diag of diags) {
    let acc = 0.0
    for (let a = 0; a < nj; a++) {
      const jOff = jIdx[a]! * n
      // Pre-multiply gV_j[r] = diag[r] * conj(v_j[r])
      const gvRe = new Float64Array(n)
      const gvIm = new Float64Array(n)
      for (let r = 0; r < n; r++) {
        const dr = diag[r]!
        gvRe[r] = dr * vecRe[jOff + r]!
        gvIm[r] = -dr * vecIm[jOff + r]!
      }
      for (let b = 0; b < nk; b++) {
        const kOff = kIdx[b]! * n
        let gr = 0.0
        let gi = 0.0
        for (let r = 0; r < n; r++) {
          const gvr = gvRe[r]!
          const gvi = gvIm[r]!
          const vkr = vecRe[kOff + r]!
          const vki = vecIm[kOff + r]!
          gr += gvr * vkr - gvi * vki
          gi += gvr * vki + gvi * vkr
        }
        const idx = b * nj + a
        acc += gr * dtpRe[idx]! - gi * dtpIm[idx]!
      }
    }
    out.push(2.0 * acc)
  }
  return out
}

function extractChiralBasis(
  eigs: Float64Array,
  vecRe: Float64Array,
  vecIm: Float64Array,
  n: number,
  chirality: number,
): { readonly re: Float64Array; readonly im: Float64Array; readonly k: number } {
  const cols: number[] = []
  for (let j = 0; j < n; j++) {
    if (chirality > 0 ? eigs[j]! < 0 : eigs[j]! > 0) cols.push(j)
  }
  const k = cols.length
  const re = new Float64Array(k * n)
  const im = new Float64Array(k * n)
  for (let a = 0; a < k; a++) {
    const srcOff = cols[a]! * n
    const dstOff = a * n
    for (let i = 0; i < n; i++) {
      re[dstOff + i] = vecRe[srcOff + i]!
      im[dstOff + i] = vecIm[srcOff + i]!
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
  const ov = (
    va: { readonly re: Float64Array; readonly im: Float64Array },
    vb: { readonly re: Float64Array; readonly im: Float64Array },
  ): CMat => {
    const m = makeCMat(k)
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
  const loop = cmatMul(cmatMul(ov(b00, b10), ov(b10, b11)), cmatMul(ov(b11, b01), ov(b01, b00)))
  return complexLuLogDet(loop).phase
}

function buildNonAbelianSu2BgLinks(
  torus: D4Torus,
  epsBg: number,
  bTwist: number,
  tVar: number,
): { readonly links: Quat[][]; readonly maxComm: number } {
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const links: Quat[][] = new Array(total)
  let maxComm = 0
  for (let x0 = 0; x0 < torus.dims[0]; x0++) {
    const sin0 = Math.sin((2.0 * PI * x0) / torus.dims[0])
    for (let x1 = 0; x1 < torus.dims[1]; x1++) {
      for (let x2 = 0; x2 < torus.dims[2]; x2++) {
        const th2 = (2.0 * PI * x2) / torus.dims[2]
        const cos2 = Math.cos(th2)
        const sin2 = Math.sin(th2)
        for (let x3 = 0; x3 < torus.dims[3]; x3++) {
          const idx = torus.ambientIdx(x0, x1, x2, x3)
          const u0 = qFromExp(0, 0.5 * bTwist * cos2, 0)
          const u1 = qFromExp(0.5 * tVar * sin0, 0, 0)
          const u2 = qFromExp(0, 0, 0.5 * bTwist * sin0)
          const u3 = qFromExp(0.5 * epsBg * sin2, 0, 0)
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

function buildU1OrbitLinks(torus: D4Torus, yCharge: number, sVal: number): C64[][] {
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const links: C64[][] = new Array(total)
  for (let x0 = 0; x0 < torus.dims[0]; x0++) {
    const c0 = Math.cos((2.0 * PI * x0) / torus.dims[0])
    const c0p = Math.cos((2.0 * PI * ((x0 + 1) % torus.dims[0])) / torus.dims[0])
    for (let x1 = 0; x1 < torus.dims[1]; x1++) {
      for (let x2 = 0; x2 < torus.dims[2]; x2++) {
        const c2 = Math.cos((2.0 * PI * x2) / torus.dims[2])
        const c2p = Math.cos((2.0 * PI * ((x2 + 1) % torus.dims[2])) / torus.dims[2])
        const ax = c0 * c2
        const a0p = c0p * c2
        const a2p = c0 * c2p
        for (let x3 = 0; x3 < torus.dims[3]; x3++) {
          const idx = torus.ambientIdx(x0, x1, x2, x3)
          links[idx] = [cCis(yCharge * sVal * (ax - a0p)), C_ONE, cCis(yCharge * sVal * (ax - a2p)), C_ONE]
        }
      }
    }
  }
  return links
}

function buildNonAbelianSu3BgLinks(
  torus: D4Torus,
  epsBg: number,
  bTwist: number,
  tVar: number,
): { readonly links: Mat3[][]; readonly maxComm: number } {
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const links: Mat3[][] = new Array(total)
  let maxComm = 0
  for (let x0 = 0; x0 < torus.dims[0]; x0++) {
    const sin0 = Math.sin((2.0 * PI * x0) / torus.dims[0])
    for (let x1 = 0; x1 < torus.dims[1]; x1++) {
      for (let x2 = 0; x2 < torus.dims[2]; x2++) {
        const th2 = (2.0 * PI * x2) / torus.dims[2]
        const cos2 = Math.cos(th2)
        const sin2 = Math.sin(th2)
        for (let x3 = 0; x3 < torus.dims[3]; x3++) {
          const idx = torus.ambientIdx(x0, x1, x2, x3)
          const u0 = su3FromGellMann([0, 0, 0, bTwist * cos2, 0, 0, 0, 0])
          const u1 = su3FromGellMann([tVar * sin0, 0, 0, 0, 0, 0, 0, 0])
          const u2 = su3FromGellMann([0, 0, 0, 0, bTwist * sin0, 0, 0, 0])
          const u3 = su3FromGellMann([epsBg * sin2, 0, 0, 0, 0, 0, 0, 0])
          links[idx] = [u0, u1, u2, u3]
          for (let mu = 0; mu < 4; mu++) {
            for (let nu = mu + 1; nu < 4; nu++) {
              maxComm = Math.max(
                maxComm,
                mat3Frob(mat3Sub(mat3Mul(links[idx]![mu]!, links[idx]![nu]!), mat3Mul(links[idx]![nu]!, links[idx]![mu]!))),
              )
            }
          }
        }
      }
    }
  }
  return { links, maxComm }
}

export function probeSu2SqU1y(opts?: {
  readonly bTwist?: number
  readonly omitLepton?: boolean
  readonly skipBargmann?: boolean
  readonly commutatorOnly?: boolean
}): {
  readonly maxComm: number
  readonly sm16Re: number
  readonly quarkOnlyRe: number
  readonly bargmannErr: number
} {
  const torus = new D4Torus([4, 2, 4, 2])
  const gammas = buildDiracGammas4d()
  const ns = torus.sites.length
  const n = 8 * ns
  const epsBg = 0.25
  const bTwist = opts?.bTwist ?? 0.30
  const { links: su2Bg, maxComm } = buildNonAbelianSu2BgLinks(torus, epsBg, bTwist, 0.0)
  if (opts?.commutatorOnly) {
    return { maxComm, sm16Re: 0, quarkOnlyRe: 0, bargmannErr: 0 }
  }
  const hw = buildD4HwSu2U1(torus, su2Bg, null, 1.0, 1.0, gammas)
  const ht = 1e-3
  const hwp1 = buildD4HwSu2U1(torus, buildNonAbelianSu2BgLinks(torus, epsBg, bTwist, ht).links, null, 1.0, 1.0, gammas)
  const hwm1 = buildD4HwSu2U1(torus, buildNonAbelianSu2BgLinks(torus, epsBg, bTwist, -ht).links, null, 1.0, 1.0, gammas)
  const hwp2 = buildD4HwSu2U1(torus, buildNonAbelianSu2BgLinks(torus, epsBg, bTwist, 0.5 * ht).links, null, 1.0, 1.0, gammas)
  const hwm2 = buildD4HwSu2U1(torus, buildNonAbelianSu2BgLinks(torus, epsBg, bTwist, -0.5 * ht).links, null, 1.0, 1.0, gammas)
  const dHwDt = makeCMat(n)
  for (let i = 0; i < n * n; i++) {
    const d1r = (hwp1.re[i]! - hwm1.re[i]!) * (0.5 / ht)
    const d1i = (hwp1.im[i]! - hwm1.im[i]!) * (0.5 / ht)
    const d2r = (hwp2.re[i]! - hwm2.re[i]!) * (1.0 / ht)
    const d2i = (hwp2.im[i]! - hwm2.im[i]!) * (1.0 / ht)
    dHwDt.re[i] = (4.0 * d2r - d1r) / 3.0
    dHwDt.im[i] = (4.0 * d2i - d1i) / 3.0
  }
  const ev = hermitianJacobi(hw)
  const diagY1 = new Float64Array(n)
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    const aVal = Math.cos((2.0 * PI * x[0]) / torus.dims[0]) * Math.cos((2.0 * PI * x[2]) / torus.dims[2])
    for (let j = 0; j < 8; j++) diagY1[8 * sx + j] = aVal
  }
  const fUnit = luscherBerryCurvaturesDiagEigen(ev.vals, ev.vecRe, ev.vecIm, dHwDt, [diagY1], 1)[0]!

  let bargmannErr = 0.0
  if (!opts?.skipBargmann) {
    const delta = 1e-3
    const su201 = buildNonAbelianSu2BgLinks(torus, epsBg, bTwist, delta).links
    const u1d = buildU1OrbitLinks(torus, 1.0, delta)
    const ev10 = hermitianJacobi(buildD4HwSu2U1(torus, su2Bg, u1d, 1.0, 1.0, gammas))
    const ev11 = hermitianJacobi(buildD4HwSu2U1(torus, su201, u1d, 1.0, 1.0, gammas))
    const ev01 = hermitianJacobi(buildD4HwSu2U1(torus, su201, null, 1.0, 1.0, gammas))
    const b00 = extractChiralBasis(ev.vals, ev.vecRe, ev.vecIm, n, 1)
    const b10 = extractChiralBasis(ev10.vals, ev10.vecRe, ev10.vecIm, n, 1)
    const b11 = extractChiralBasis(ev11.vals, ev11.vecRe, ev11.vecIm, n, 1)
    const b01 = extractChiralBasis(ev01.vals, ev01.vecRe, ev01.vecIm, n, 1)
    const bargUnit = -bargmannPlaquettePhase(b00, b10, b11, b01, n) / (delta * delta)
    bargmannErr = Math.abs(bargUnit - fUnit) / Math.max(Math.abs(fUnit), 1e-15)
  }

  const quarkOnlyRe = 3.0 * (1.0 / 6.0) * fUnit
  const sm16Re = opts?.omitLepton ? quarkOnlyRe : quarkOnlyRe + (-0.5) * fUnit
  return { maxComm, sm16Re, quarkOnlyRe, bargmannErr }
}

export function probeSu3Channels(opts?: { readonly treatAntifundAsFund?: boolean }): {
  readonly maxComm: number
  readonly sm16Su3SqU1yRe: number
  readonly missingDrRe: number
  readonly sm16Su3CubicRe: number
  readonly quarkOnlyCubicRe: number
} {
  const torus = new D4Torus([4, 2, 4, 2])
  const gammas = buildDiracGammas4d()
  const ns = torus.sites.length
  const n = 12 * ns
  const epsBg = 0.25
  const bTwist = 0.40
  const { links: su3Bg, maxComm } = buildNonAbelianSu3BgLinks(torus, epsBg, bTwist, 0.0)
  const ht = 1e-3
  const su3P1 = buildNonAbelianSu3BgLinks(torus, epsBg, bTwist, ht).links
  const su3M1 = buildNonAbelianSu3BgLinks(torus, epsBg, bTwist, -ht).links

  const evalRep = (antifund: boolean): { readonly fy: number; readonly fc: number } => {
    const hw = buildD4HwSu3(torus, su3Bg, antifund, 1.0, 1.0, gammas)
    const hwp = buildD4HwSu3(torus, su3P1, antifund, 1.0, 1.0, gammas)
    const hwm = buildD4HwSu3(torus, su3M1, antifund, 1.0, 1.0, gammas)
    const dHw = makeCMat(n)
    for (let i = 0; i < n * n; i++) {
      dHw.re[i] = (hwp.re[i]! - hwm.re[i]!) * (0.5 / ht)
      dHw.im[i] = (hwp.im[i]! - hwm.im[i]!) * (0.5 / ht)
    }
    const ev = hermitianJacobi(hw)
    const diagY = new Float64Array(n)
    const diagL8 = new Float64Array(n)
    const s3 = Math.sqrt(3.0)
    const l8 = antifund ? [-0.5 / s3, -0.5 / s3, 1.0 / s3] : [0.5 / s3, 0.5 / s3, -1.0 / s3]
    for (let sx = 0; sx < ns; sx++) {
      const x = torus.sites[sx]!
      const aVal = Math.cos((2.0 * PI * x[0]) / torus.dims[0]) * Math.cos((2.0 * PI * x[2]) / torus.dims[2])
      for (let sp = 0; sp < 4; sp++) {
        for (let c = 0; c < 3; c++) {
          const idx = 12 * sx + 3 * sp + c
          diagY[idx] = aVal
          diagL8[idx] = aVal * l8[c]!
        }
      }
    }
    const [fy, fc] = luscherBerryCurvaturesDiagEigen(ev.vals, ev.vecRe, ev.vecIm, dHw, [diagY, diagL8], 1)
    return { fy: fy!, fc: fc! }
  }

  const r3 = evalRep(false)
  const r3b = opts?.treatAntifundAsFund ? r3 : evalRep(true)
  const sm16Su3SqU1yRe = 2.0 * (1.0 / 6.0) * r3.fy + (-2.0 / 3.0) * r3b.fy + (1.0 / 3.0) * r3b.fy
  const missingDrRe = 2.0 * (1.0 / 6.0) * r3.fy + (-2.0 / 3.0) * r3b.fy
  const sm16Su3CubicRe = 2.0 * r3.fc + 2.0 * r3b.fc
  const quarkOnlyCubicRe = 2.0 * r3.fc
  return { maxComm, sm16Su3SqU1yRe, missingDrRe, sm16Su3CubicRe, quarkOnlyCubicRe }
}

export function probeWessZumino3Cube(flipOneFace = false): {
  readonly maxAbsFace: number
  readonly sumErr: number
} {
  const torus = new D4Torus([4, 2, 4, 2])
  const gammas = buildDiracGammas4d()
  const ns = torus.sites.length
  const n = 8 * ns
  const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
  const buildCubeHw = (s: number, t: number, u: number): CMat => {
    const gSite: Quat[] = new Array(total)
    const gU1: C64[] = new Array(total)
    for (let x0 = 0; x0 < torus.dims[0]; x0++) {
      const th0 = (2.0 * PI * x0) / torus.dims[0]
      for (let x1 = 0; x1 < torus.dims[1]; x1++) {
        for (let x2 = 0; x2 < torus.dims[2]; x2++) {
          const th2 = (2.0 * PI * x2) / torus.dims[2]
          for (let x3 = 0; x3 < torus.dims[3]; x3++) {
            const idx = torus.ambientIdx(x0, x1, x2, x3)
            const a1 = Math.cos(th0) * Math.cos(th2)
            const a2 = Math.sin(th0) * Math.cos(th2)
            gSite[idx] = qFromExp(0.5 * s * a1, 0.5 * t * a2, 0)
            gU1[idx] = cCis(s * a1 + 0.5 * t * a2)
          }
        }
      }
    }
    const su2Links: Quat[][] = new Array(total)
    const u1Links: C64[][] = new Array(total)
    for (let x0 = 0; x0 < torus.dims[0]; x0++) {
      const th0 = (2.0 * PI * x0) / torus.dims[0]
      for (let x1 = 0; x1 < torus.dims[1]; x1++) {
        for (let x2 = 0; x2 < torus.dims[2]; x2++) {
          const th2 = (2.0 * PI * x2) / torus.dims[2]
          for (let x3 = 0; x3 < torus.dims[3]; x3++) {
            const x: [number, number, number, number] = [x0, x1, x2, x3]
            const idx = torus.ambientIdx(x0, x1, x2, x3)
            const baseSu2: readonly Quat[] = [
              qFromExp(0.10 * s * Math.sin(th2), (0.12 + 0.6 * s) * Math.cos(th2), 0),
              qFromExp(0.5 * (0.14 + t) * Math.sin(th0), 0, 0.1 * Math.sin(th2)),
              qFromExp(0, 0.08 * t * Math.cos(th0), 0.12 * Math.sin(th0)),
              qFromExp((0.16 + 0.8 * u) * Math.sin(th2), (0.08 + 0.5 * u) * Math.cos(th0), 0),
            ]
            const baseU1: readonly C64[] = [
              cCis((0.12 + 0.6 * s) * Math.cos(th2)),
              cCis((0.14 + t) * Math.sin(th0)),
              cCis(0.10 * Math.sin(th0)),
              cCis((0.18 + 0.8 * u) * Math.sin(th2)),
            ]
            const l2: Quat[] = new Array(4)
            const l1: C64[] = new Array(4)
            for (let mu = 0; mu < 4; mu++) {
              const y = torus.shift(x, mu, 1)
              const yIdx = torus.ambientIdx(y[0], y[1], y[2], y[3])
              l2[mu] = qNorm(qMul(qMul(gSite[idx]!, baseSu2[mu]!), qConj(gSite[yIdx]!)))
              l1[mu] = cMul(cMul(gU1[idx]!, baseU1[mu]!), cConj(gU1[yIdx]!))
            }
            su2Links[idx] = l2
            u1Links[idx] = l1
          }
        }
      }
    }
    return buildD4HwSu2U1(torus, su2Links, u1Links, 1.0, 1.0, gammas)
  }
  const d = 0.08
  const coords: readonly (readonly [number, number, number])[] = [
    [0, 0, 0],
    [d, 0, 0],
    [0, d, 0],
    [d, d, 0],
    [0, 0, d],
    [d, 0, d],
    [0, d, d],
    [d, d, d],
  ]
  const bases = coords.map(([s, t, u]) => {
    const ev = hermitianJacobi(buildCubeHw(s, t, u))
    return extractChiralBasis(ev.vals, ev.vecRe, ev.vecIm, n, 1)
  })
  const fz0 = bargmannPlaquettePhase(bases[0]!, bases[1]!, bases[3]!, bases[2]!, n)
  const fz1 = bargmannPlaquettePhase(bases[4]!, bases[5]!, bases[7]!, bases[6]!, n)
  const fy0 = bargmannPlaquettePhase(bases[0]!, bases[1]!, bases[5]!, bases[4]!, n)
  const fy1 = bargmannPlaquettePhase(bases[2]!, bases[3]!, bases[7]!, bases[6]!, n)
  const fx0 = bargmannPlaquettePhase(bases[0]!, bases[2]!, bases[6]!, bases[4]!, n)
  const fx1 = bargmannPlaquettePhase(bases[1]!, bases[3]!, bases[7]!, bases[5]!, n)
  const maxAbsFace = Math.max(Math.abs(fz0), Math.abs(fz1), Math.abs(fy0), Math.abs(fy1), Math.abs(fx0), Math.abs(fx1))
  const sgnFlip = flipOneFace ? -1.0 : 1.0
  const rawSum = sgnFlip * fz1 - fz0 - fy1 + fy0 + fx1 - fx0
  const chern = Math.round(rawSum / (2.0 * PI))
  const residual = rawSum - 2.0 * PI * chern
  return { maxAbsFace, sumErr: Math.abs(residual) }
}

function buildRealBasisW8(): readonly (readonly C64[])[] {
  const s = 1.0 / Math.sqrt(2.0)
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

function hwSu2ToRealBasis(hw: CMat, ns: number, w8: readonly (readonly C64[])[]): Float64Array {
  const n = 8 * ns
  const rmat = new Float64Array(n * n)
  for (let sx = 0; sx < ns; sx++) {
    for (let sy = 0; sy < ns; sy++) {
      for (let a = 0; a < 8; a++) {
        for (let b = 0; b < 8; b++) {
          let accRe = 0
          for (let p = 0; p < 8; p++) {
            const wap = w8[a]![p]!
            if (wap.re === 0 && wap.im === 0) continue
            const row = (8 * sx + p) * n + 8 * sy
            for (let q = 0; q < 8; q++) {
              const wbq = w8[b]![q]!
              if (wbq.re === 0 && wbq.im === 0) continue
              const hr = hw.re[row + q]!
              const hi = hw.im[row + q]!
              const t1r = wap.re * hr - wap.im * hi
              const t1i = wap.re * hi + wap.im * hr
              accRe += t1r * wbq.re + t1i * wbq.im
            }
          }
          rmat[(8 * sx + a) * n + (8 * sy + b)] = accRe
        }
      }
    }
  }
  return rmat
}

function thooftEta(a: number, mu: number, nu: number, selfDual: boolean): number {
  if (mu === nu) return 0
  const sd = selfDual ? 1.0 : -1.0
  if (mu === 0) return nu === a + 1 ? sd : 0
  if (nu === 0) return mu === a + 1 ? -sd : 0
  const i = a + 1
  if ((i === 1 && mu === 2 && nu === 3) || (i === 2 && mu === 3 && nu === 1) || (i === 3 && mu === 1 && nu === 2)) return 1
  if ((i === 1 && mu === 3 && nu === 2) || (i === 3 && mu === 2 && nu === 1) || (i === 2 && mu === 1 && nu === 3)) return -1
  return 0
}

function buildBpstPathLinks(torus: D4Torus, sParam: number, rho: number, scale: number): Quat[][] {
  const dims = torus.dims
  const total = dims[0] * dims[1] * dims[2] * dims[3]
  const links: Quat[][] = new Array(total)
  for (let x0 = 0; x0 < dims[0]; x0++) {
    for (let x1 = 0; x1 < dims[1]; x1++) {
      for (let x2 = 0; x2 < dims[2]; x2++) {
        for (let x3 = 0; x3 < dims[3]; x3++) {
          const idx = torus.ambientIdx(x0, x1, x2, x3)
          const row: Quat[] = new Array(4)
          for (let mu = 0; mu < 4; mu++) {
            const y = [x0 - 1.5, x1 - 0.5, x2 - 1.5, x3 - 0.5]
            y[mu] = y[mu]! + 0.5
            if (y[mu]! > dims[mu]! * 0.5) y[mu] = y[mu]! - dims[mu]!
            const r2 = y[0]! * y[0]! + y[1]! * y[1]! + y[2]! * y[2]! + y[3]! * y[3]!
            const v = [0, 0, 0]
            for (let a = 0; a < 3; a++) {
              let sum = 0
              for (let nu = 0; nu < 4; nu++) sum += thooftEta(a, mu, nu, true) * y[nu]!
              v[a] = (sParam * scale * sum) / (r2 + rho * rho)
            }
            row[mu] = qFromExp(v[0]!, v[1]!, v[2]!)
          }
          links[idx] = row
        }
      }
    }
  }
  return links
}

export function probeWittenBpstSector(opts?: {
  readonly scale?: number
  readonly q2EvenControl?: boolean
  readonly skipFlow?: boolean
  readonly nLoop?: number
}): {
  readonly indexTraceVal: number
  readonly spectralCrossings: number
  readonly crossingSStar: number
  readonly holonomyDet: number
  readonly sm4DoubletsSign: number
} {
  const torus = new D4Torus([4, 2, 4, 2])
  const gammas = buildDiracGammas4d()
  const w8 = buildRealBasisW8()
  const ns = torus.sites.length
  const n = 8 * ns
  const scale = opts?.scale ?? 1.5
  const apDir = 0
  const pathLinks = (sp: number): Quat[][] => {
    if (!opts?.q2EvenControl) return buildBpstPathLinks(torus, sp, 0.9, scale)
    const dims = torus.dims
    const total = dims[0] * dims[1] * dims[2] * dims[3]
    const f01 = (2.0 * PI) / (dims[0] * dims[1])
    const f23 = (-2.0 * PI) / (dims[2] * dims[3])
    const s01 = sp
    const s23 = sp * (0.85 + 0.15 * sp)
    const links: Quat[][] = new Array(total)
    for (let x0 = 0; x0 < dims[0]; x0++) {
      for (let x1 = 0; x1 < dims[1]; x1++) {
        for (let x2 = 0; x2 < dims[2]; x2++) {
          for (let x3 = 0; x3 < dims[3]; x3++) {
            const idx = torus.ambientIdx(x0, x1, x2, x3)
            const u0 = x0 === dims[0] - 1 && x1 === 1 ? qFromExp(s01 * PI, 0, 0) : Q_ID
            const u1 = qFromExp(0, 0, s01 * f01 * (x0 - 1.5))
            const u2 = x2 === dims[2] - 1 && x3 === 1 ? qFromExp(s23 * PI, 0, 0) : Q_ID
            const u3 = qFromExp(0, 0, s23 * f23 * (x2 - 1.5))
            links[idx] = [u0, u1, u2, u3]
          }
        }
      }
    }
    return links
  }

  const countNeg = (sp: number): number => {
    const rhw = hwSu2ToRealBasis(buildD4HwSu2U1(torus, pathLinks(sp), null, 1.0, 1.0, gammas, apDir), ns, w8)
    return realSymmetricNegCount(rhw, n)
  }

  let totalCrossings = 0
  let crossingSStar = 0.0
  if (!opts?.skipFlow) {
    const nGrid = 10
    let prev = countNeg(0)
    let bracket: [number, number, number] | null = null
    for (let step = 1; step <= nGrid; step++) {
      const s = step / nGrid
      const cur = countNeg(s)
      if (cur !== prev) {
        totalCrossings += Math.abs(cur - prev)
        if (!bracket) bracket = [(step - 1) / nGrid, s, prev]
      }
      prev = cur
    }

    if (bracket) {
      let [lo, hi, nLo] = bracket
      for (let it = 0; it < 34; it++) {
        const mid = 0.5 * (lo + hi)
        if (countNeg(mid) === nLo) lo = mid
        else hi = mid
      }
      crossingSStar = 0.5 * (lo + hi)
    }
  }

  const links1 = pathLinks(1.0)
  const rhw1 = hwSu2ToRealBasis(buildD4HwSu2U1(torus, links1, null, 1.0, 1.0, gammas, apDir), ns, w8)
  const ev1 = realSymmetricJacobi(rhw1, n, true)
  let kChiral = 0
  for (let i = 0; i < n; i++) if (ev1.vals[i]! < 0) kChiral++
  const indexTraceVal = kChiral - n / 2

  // Closed 2 pi global SU(2) center-rotation Kato-Bargmann real holonomy probing instanton Z_2 parity
  // (-1)^{dim P_+} (the instanton-sector corollary of Witten's SU(2) anomaly, not an explicit pi_4(SU(2)) map)
  const nLoop = opts?.nLoop ?? 8
  const vZero = new Float64Array(kChiral * n)
  for (let k = 0; k < kChiral; k++) {
    vZero.set(ev1.vecs.subarray(k * n, (k + 1) * n), k * n)
  }
  let vPrev = new Float64Array(vZero)
  let holSign = 1.0
  for (let step = 1; step <= nLoop; step++) {
    const th = (2.0 * PI * step) / nLoop
    const gTh = qFromExp(0, 0, 0.5 * th)
    const gThC = qConj(gTh)
    const rot: Quat[][] = links1.map((row) => row.map((u) => qNorm(qMul(qMul(gTh, u), gThC))))
    const rhwT = hwSu2ToRealBasis(buildD4HwSu2U1(torus, rot, null, 1.0, 1.0, gammas, apDir), ns, w8)
    const evT = realSymmetricJacobi(rhwT, n, true)
    const vCur = new Float64Array(kChiral * n)
    for (let k = 0; k < kChiral; k++) vCur.set(evT.vecs.subarray(k * n, (k + 1) * n), k * n)
    const ov = new Float64Array(kChiral * kChiral)
    for (let i = 0; i < kChiral; i++) {
      const iOff = i * n
      for (let j = 0; j < kChiral; j++) {
        const jOff = j * n
        let acc = 0
        for (let r = 0; r < n; r++) acc += vPrev[iOff + r]! * vCur[jOff + r]!
        ov[i * kChiral + j] = acc
      }
    }
    holSign *= realDetSignAndLog(ov, kChiral).sign
    vPrev = vCur
  }
  const ovEnd = new Float64Array(kChiral * kChiral)
  for (let i = 0; i < kChiral; i++) {
    const iOff = i * n
    for (let j = 0; j < kChiral; j++) {
      const jOff = j * n
      let acc = 0
      for (let r = 0; r < n; r++) acc += vPrev[iOff + r]! * vZero[jOff + r]!
      ovEnd[i * kChiral + j] = acc
    }
  }
  const holonomyDet = holSign * realDetSignAndLog(ovEnd, kChiral).sign
  return {
    indexTraceVal,
    spectralCrossings: totalCrossings,
    crossingSStar,
    holonomyDet,
    sm4DoubletsSign: Math.pow(holonomyDet, 4),
  }
}

export function probe5dDomainWallSlab(m5: number): {
  readonly alphaGap: number
  readonly deltaResLs4: number
  readonly deltaResLs16: number
  readonly decayRatio4To16: number
} {
  const torus = new D4Torus([4, 2, 4, 2])
  const gammas = buildDiracGammas4d()
  const ns = torus.sites.length
  const n = 8 * ns
  const half = n / 2
  const a5 = 0.5
  const { links: su2Bg } = buildNonAbelianSu2BgLinks(torus, 0.25, 0.25, 0.15)
  const hw = buildD4HwSu2U1(torus, su2Bg, null, 1.0, m5, gammas)
  const bMat = makeCMat(n)
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 4; a++) {
      const g5 = a < 2 ? 1.0 : -1.0
      for (let ca = 0; ca < 2; ca++) {
        const r = 8 * s + 2 * a + ca
        for (let col = 0; col < n; col++) {
          bMat.re[r * n + col] = (r === col ? 1.0 : 0.0) + hw.re[r * n + col]! * g5 * a5
          bMat.im[r * n + col] = hw.im[r * n + col]! * g5 * a5
        }
      }
    }
  }
  const plusIdx: number[] = []
  const minusIdx: number[] = []
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) plusIdx.push(8 * s + 2 * a + c)
    for (let a = 2; a < 4; a++) for (let c = 0; c < 2; c++) minusIdx.push(8 * s + 2 * a + c)
  }
  const bpp = makeCMat(half)
  const bpm = makeCMat(half)
  const bmp = makeCMat(half)
  const bmm = makeCMat(half)
  for (let i = 0; i < half; i++) {
    const pi = plusIdx[i]!
    const mi = minusIdx[i]!
    for (let j = 0; j < half; j++) {
      const pj = plusIdx[j]!
      const mj = minusIdx[j]!
      bpp.re[i * half + j] = bMat.re[pi * n + pj]!
      bpp.im[i * half + j] = bMat.im[pi * n + pj]!
      bpm.re[i * half + j] = bMat.re[pi * n + mj]!
      bpm.im[i * half + j] = bMat.im[pi * n + mj]!
      bmp.re[i * half + j] = bMat.re[mi * n + pj]!
      bmp.im[i * half + j] = bMat.im[mi * n + pj]!
      bmm.re[i * half + j] = bMat.re[mi * n + mj]!
      bmm.im[i * half + j] = bMat.im[mi * n + mj]!
    }
  }
  const bppInv = complexLuLogDetAndInv(bpp).inv
  const tpmNeg = cmatMul(bppInv, bpm)
  const tmp = cmatMul(bmp, bppInv)
  const schurSub = cmatMul(tmp, bpm)
  const tMat = makeCMat(n)
  for (let i = 0; i < half; i++) {
    for (let j = 0; j < half; j++) {
      tMat.re[i * n + j] = bppInv.re[i * half + j]!
      tMat.im[i * n + j] = bppInv.im[i * half + j]!
      tMat.re[i * n + (half + j)] = -tpmNeg.re[i * half + j]!
      tMat.im[i * n + (half + j)] = -tpmNeg.im[i * half + j]!
      tMat.re[(half + i) * n + j] = tmp.re[i * half + j]!
      tMat.im[(half + i) * n + j] = tmp.im[i * half + j]!
      tMat.re[(half + i) * n + (half + j)] = bmm.re[i * half + j]! - schurSub.re[i * half + j]!
      tMat.im[(half + i) * n + (half + j)] = bmm.im[i * half + j]! - schurSub.im[i * half + j]!
    }
  }
  const { vals } = hermitianJacobi(tMat)
  let alphaGap = Infinity
  for (let k = 0; k < n; k++) alphaGap = Math.min(alphaGap, Math.abs(-Math.log(vals[k]!)))
  const defectForLs = (ls: number): number => {
    let opNorm = 0
    for (let k = 0; k < n; k++) {
      const x = 0.5 * ls * Math.abs(-Math.log(vals[k]!))
      const r = Math.exp(-2.0 * x)
      const s2 = (4.0 * r) / ((1.0 + r) * (1.0 + r))
      opNorm = Math.max(opNorm, 0.5 * s2)
    }
    return opNorm
  }
  const deltaResLs4 = defectForLs(4)
  const deltaResLs16 = defectForLs(16)
  return { alphaGap, deltaResLs4, deltaResLs16, decayRatio4To16: deltaResLs4 / Math.max(deltaResLs16, 1e-300) }
}

// =================================================================================================
// 4. PART 3: L = 6 DYNAMICALLY GAUGED SU(2) x Spin(7) SCHUR PROBE & MUTANT HARNESS
// =================================================================================================

const OCT_GAMMAS: readonly (readonly (readonly number[])[])[] = (() => {
  const entries: readonly (readonly (readonly [number, number])[])[] = [
    [[1, 0], [3, 2], [5, 4], [6, 7]],
    [[2, 0], [1, 3], [6, 4], [7, 5]],
    [[3, 0], [2, 1], [7, 4], [5, 6]],
    [[4, 0], [1, 5], [2, 6], [3, 7]],
    [[5, 0], [4, 1], [2, 7], [6, 3]],
    [[6, 0], [7, 1], [4, 2], [3, 5]],
    [[7, 0], [1, 6], [5, 2], [4, 3]],
  ]
  return entries.map((pairs) => {
    const m = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
    for (const [i, j] of pairs) {
      m[i]![j] = 1
      m[j]![i] = -1
    }
    return m
  })
})()

function buildSiteYukawa(phi: readonly number[], epsX: number, gSmg: number, mBreak: number): number[][] {
  const a = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
  for (let i = 0; i < 8; i++) a[i]![i] = gSmg * phi[0]!
  for (let m = 0; m < 7; m++) {
    let coeff = gSmg * epsX * phi[m + 1]!
    if (m === 0) coeff += mBreak * epsX
    if (coeff === 0) continue
    const gm = OCT_GAMMAS[m]!
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const v = gm[i]![j]!
        if (v !== 0) a[i]![j] = a[i]![j]! + coeff * v
      }
    }
  }
  return a
}

function invertReal8x8(a: readonly (readonly number[])[]): { readonly inv: number[][]; readonly logAbs: number } {
  const m = a.map((r) => [...r])
  const inv: number[][] = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (__, j) => (i === j ? 1 : 0)))
  let logAbs = 0
  for (let col = 0; col < 8; col++) {
    let piv = col
    let maxV = Math.abs(m[col]![col]!)
    for (let r = col + 1; r < 8; r++) {
      const v = Math.abs(m[r]![col]!)
      if (v > maxV) {
        maxV = v
        piv = r
      }
    }
    if (piv !== col) {
      const tm = m[col]!
      m[col] = m[piv]!
      m[piv] = tm
      const ti = inv[col]!
      inv[col] = inv[piv]!
      inv[piv] = ti
    }
    const d = m[col]![col]!
    logAbs += Math.log(Math.abs(d))
    const invD = 1.0 / d
    for (let j = 0; j < 8; j++) {
      m[col]![j] = m[col]![j]! * invD
      inv[col]![j] = inv[col]![j]! * invD
    }
    for (let r = 0; r < 8; r++) {
      if (r === col) continue
      const f = m[r]![col]!
      if (f === 0) continue
      for (let j = 0; j < 8; j++) {
        m[r]![j] = m[r]![j]! - f * m[col]![j]!
        inv[r]![j] = inv[r]![j]! - f * inv[col]![j]!
      }
    }
  }
  return { inv, logAbs }
}

class SmgLattice2D {
  readonly l: number
  readonly vol: number
  readonly nHalf: number
  constructor(l: number) {
    this.l = l
    this.vol = l * l
    this.nHalf = (l * l) / 2
  }
  coords(s: number): [number, number] {
    return [s % this.l, Math.floor(s / this.l)]
  }
  siteOf(x: number, t: number): number {
    return t * this.l + x
  }
  parity(s: number): number {
    const [x, t] = this.coords(s)
    return (x + t) & 1
  }
  eps(s: number): number {
    return this.parity(s) === 0 ? 1.0 : -1.0
  }
  fwd(s: number, mu: number): [number, number] {
    const [x, t] = this.coords(s)
    if (mu === 0) return [this.siteOf((x + 1) % this.l, t), 1.0]
    return [this.siteOf(x, (t + 1) % this.l), t + 1 === this.l ? -1.0 : 1.0]
  }
  bwd(s: number, mu: number): [number, number] {
    const [x, t] = this.coords(s)
    if (mu === 0) return [this.siteOf((x + this.l - 1) % this.l, t), 1.0]
    return [this.siteOf(x, (t + this.l - 1) % this.l), t === 0 ? -1.0 : 1.0]
  }
  eta(s: number, mu: number): number {
    if (mu === 0) return 1.0
    return (this.coords(s)[0] & 1) === 0 ? 1.0 : -1.0
  }
  linkIdx(s: number, mu: number): number {
    return s * 2 + mu
  }
}

interface SmgCfg {
  readonly links: Quat[]
  readonly rotors: number[][]
}
function randomSmgCfg(lat: SmgLattice2D, rng: SplitMix64): SmgCfg {
  const links: Quat[] = []
  for (let i = 0; i < lat.vol * 2; i++) links.push(qSample(rng))
  const rotors: number[][] = []
  for (let x = 0; x < lat.vol; x++) {
    const v = new Array<number>(8)
    let n2 = 0
    for (let a = 0; a < 8; a++) {
      const z = rng.nextNormal()
      v[a] = z
      n2 += z * z
    }
    const inv = 1.0 / Math.sqrt(n2)
    for (let a = 0; a < 8; a++) v[a] = v[a]! * inv
    rotors.push(v)
  }
  return { links, rotors }
}
function dot8(a: readonly number[], b: readonly number[]): number {
  let s = 0
  for (let i = 0; i < 8; i++) s += a[i]! * b[i]!
  return s
}

function evalSmgSchurAndForces(
  lat: SmgLattice2D,
  cfg: SmgCfg,
  opts: {
    readonly betaG: number
    readonly gSmg: number
    readonly mBreak?: number
    readonly u2TwistAngle?: number
    readonly flipGaugeFermion?: boolean
  },
): {
  readonly logAbsDet: number
  readonly phase: number
  readonly gForce: number[][]
  readonly rForce: number[][]
  readonly active4Min: number
  readonly orth24Max: number
} {
  const mBreak = opts.mBreak ?? 0.0
  const twist = opts.u2TwistAngle ?? 0.0
  const twistPh = cCis(twist)
  const twistPhConj = cConj(twistPh)

  const evens: number[] = []
  const odds: number[] = []
  const local = new Int32Array(lat.vol)
  for (let s = 0; s < lat.vol; s++) {
    if (lat.parity(s) === 0) {
      local[s] = evens.length
      evens.push(s)
    } else {
      local[s] = odds.length
      odds.push(s)
    }
  }
  const nh = lat.nHalf
  const nd = 16 * nh
  const aEvenInv: number[][][] = []
  let logDetEe = 0
  for (const xe of evens) {
    const { inv, logAbs } = invertReal8x8(buildSiteYukawa(cfg.rotors[xe]!, lat.eps(xe), opts.gSmg, mBreak))
    aEvenInv.push(inv)
    logDetEe += 2.0 * logAbs
  }
  const schur = makeCMat(nd)
  for (let io = 0; io < nh; io++) {
    const xo = odds[io]!
    const ao = buildSiteYukawa(cfg.rotors[xo]!, lat.eps(xo), opts.gSmg, mBreak)
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = ao[f1]![f2]!
          if (v !== 0) schur.re[(io * 16 + c * 8 + f1) * nd + (io * 16 + c * 8 + f2)] = v
        }
      }
    }
  }
  const keoByE: Array<Array<readonly [number, Mat2]>> = Array.from({ length: nh }, () => [])
  const koeByE: Array<Array<readonly [number, Mat2]>> = Array.from({ length: nh }, () => [])
  const applyTwist = (m: Mat2, ph: C64): Mat2 => [
    [cMul(m[0][0], ph), cMul(m[0][1], ph)],
    [cMul(m[1][0], ph), cMul(m[1][1], ph)],
  ]
  for (let ie = 0; ie < nh; ie++) {
    const xe = evens[ie]!
    for (let mu = 0; mu < 2; mu++) {
      const etaE = lat.eta(xe, mu)
      const [yo, bcF] = lat.fwd(xe, mu)
      const ioF = local[yo]!
      const coefF = 0.5 * etaE * bcF
      let uF = qToMat2(cfg.links[lat.linkIdx(xe, mu)]!)
      let uFDag = qToMat2(qConj(cfg.links[lat.linkIdx(xe, mu)]!))
      if (mu === 1 && twist !== 0) {
        uF = applyTwist(uF, twistPh)
        uFDag = applyTwist(uFDag, twistPhConj)
      }
      keoByE[ie]!.push([ioF, mat2Scale(uF, coefF)])
      koeByE[ie]!.push([ioF, mat2Scale(uFDag, -coefF)])

      const [yoB, bcB] = lat.bwd(xe, mu)
      const ioB = local[yoB]!
      const coefB = 0.5 * lat.eta(yoB, mu) * bcB
      let uB = qToMat2(cfg.links[lat.linkIdx(yoB, mu)]!)
      let uBDag = qToMat2(qConj(cfg.links[lat.linkIdx(yoB, mu)]!))
      if (mu === 1 && twist !== 0) {
        uB = applyTwist(uB, twistPh)
        uBDag = applyTwist(uBDag, twistPhConj)
      }
      keoByE[ie]!.push([ioB, mat2Scale(uBDag, -coefB)])
      koeByE[ie]!.push([ioB, mat2Scale(uB, coefB)])
    }
    const invE = aEvenInv[ie]!
    for (const [io1, mOe] of koeByE[ie]!) {
      for (const [io2, mEo] of keoByE[ie]!) {
        const prod = mat2Mul(mOe, mEo)
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const pc = prod[c1]![c2]!
            if (pc.re === 0 && pc.im === 0) continue
            for (let f1 = 0; f1 < 8; f1++) {
              for (let f2 = 0; f2 < 8; f2++) {
                const ainv = invE[f1]![f2]!
                if (ainv === 0) continue
                const idx = (io1 * 16 + c1 * 8 + f1) * nd + (io2 * 16 + c2 * 8 + f2)
                schur.re[idx] = schur.re[idx]! - pc.re * ainv
                schur.im[idx] = schur.im[idx]! - pc.im * ainv
              }
            }
          }
        }
      }
    }
  }
  const { logAbs: laS, phase, inv: sInv } = complexLuLogDetAndInv(schur)
  const logAbsDet = logDetEe + laS

  const gForce = Array.from({ length: lat.vol * 2 }, () => [0, 0, 0])
  const rForce = Array.from({ length: lat.vol }, () => new Array<number>(8).fill(0))
  for (let x = 0; x < lat.vol; x++) {
    for (let mu = 0; mu < 2; mu++) {
      const nu = 1 - mu
      const [xMu] = lat.fwd(x, mu)
      const [xNu] = lat.fwd(x, nu)
      const fwdSt = qMul(qMul(cfg.links[lat.linkIdx(xMu, nu)]!, qConj(cfg.links[lat.linkIdx(xNu, mu)]!)), qConj(cfg.links[lat.linkIdx(x, nu)]!))
      const [xMnu] = lat.bwd(x, nu)
      const [xMuMnu] = lat.bwd(xMu, nu)
      const bwdSt = qMul(qMul(qConj(cfg.links[lat.linkIdx(xMuMnu, nu)]!), qConj(cfg.links[lat.linkIdx(xMnu, mu)]!)), cfg.links[lat.linkIdx(xMnu, nu)]!)
      const uv = qToMat2(qMul(cfg.links[lat.linkIdx(x, mu)]!, qAdd(fwdSt, bwdSt)))
      const li = lat.linkIdx(x, mu)
      for (let k = 0; k < 3; k++) gForce[li]![k] = 0.5 * opts.betaG * reTrISigma(k, uv)
    }
  }
  const fSgn = opts.flipGaugeFermion ? -1.0 : 1.0
  const bilAcc = new Float64Array(28)
  const addSiteBil = (gLoc: number[][], epsX: number): void => {
    let pIdx = 0
    for (let a = 0; a < 8; a++) {
      for (let b = a + 1; b < 8; b++) {
        bilAcc[pIdx] = bilAcc[pIdx]! + epsX * 0.5 * (gLoc[a]![b]! - gLoc[b]![a]!)
        pIdx++
      }
    }
  }
  for (let io = 0; io < nh; io++) {
    const xo = odds[io]!
    const epsX = lat.eps(xo)
    const gLoc = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        const r = io * 16 + c * 8 + f1
        for (let f2 = 0; f2 < 8; f2++) {
          gLoc[f1]![f2] = gLoc[f1]![f2]! + sInv.re[r * nd + (io * 16 + c * 8 + f2)]!
        }
      }
    }
    addSiteBil(gLoc, epsX)
    let trId = 0
    for (let f = 0; f < 8; f++) trId += gLoc[f]![f]!
    rForce[xo]![0] = rForce[xo]![0]! + opts.gSmg * trId
    for (let m = 0; m < 7; m++) {
      let trG = 0
      const gm = OCT_GAMMAS[m]!
      for (let f1 = 0; f1 < 8; f1++) for (let f2 = 0; f2 < 8; f2++) trG += gLoc[f1]![f2]! * gm[f2]![f1]!
      rForce[xo]![m + 1] = rForce[xo]![m + 1]! + opts.gSmg * epsX * trG
    }
  }
  for (let ie = 0; ie < nh; ie++) {
    const xe = evens[ie]!
    const invE = aEvenInv[ie]!
    const nbOdds: number[] = []
    for (const [ioNb] of keoByE[ie]!) if (!nbOdds.includes(ioNb)) nbOdds.push(ioNb)
    const geoMap = new Map<number, { readonly re: Float64Array; readonly im: Float64Array }>()
    const goeMap = new Map<number, { readonly re: Float64Array; readonly im: Float64Array }>()
    for (const ioCol of nbOdds) {
      const tmpR = new Float64Array(256)
      const tmpI = new Float64Array(256)
      for (const [ioK, m2] of keoByE[ie]!) {
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const w = m2[c1]![c2]!
            if (w.re === 0 && w.im === 0) continue
            for (let f1 = 0; f1 < 8; f1++) {
              const sRow = (ioK * 16 + c2 * 8 + f1) * nd + ioCol * 16
              const dRow = (c1 * 8 + f1) * 16
              for (let j = 0; j < 16; j++) {
                const sr = sInv.re[sRow + j]!
                const si = sInv.im[sRow + j]!
                tmpR[dRow + j] = tmpR[dRow + j]! + (w.re * sr - w.im * si)
                tmpI[dRow + j] = tmpI[dRow + j]! + (w.re * si + w.im * sr)
              }
            }
          }
        }
      }
      const eoR = new Float64Array(256)
      const eoI = new Float64Array(256)
      for (let c = 0; c < 2; c++) {
        for (let f1 = 0; f1 < 8; f1++) {
          for (let f2 = 0; f2 < 8; f2++) {
            const ainv = -invE[f1]![f2]!
            if (ainv === 0) continue
            for (let j = 0; j < 16; j++) {
              eoR[(c * 8 + f1) * 16 + j] = eoR[(c * 8 + f1) * 16 + j]! + tmpR[(c * 8 + f2) * 16 + j]! * ainv
              eoI[(c * 8 + f1) * 16 + j] = eoI[(c * 8 + f1) * 16 + j]! + tmpI[(c * 8 + f2) * 16 + j]! * ainv
            }
          }
        }
      }
      geoMap.set(ioCol, { re: eoR, im: eoI })

      const skR = new Float64Array(256)
      const skI = new Float64Array(256)
      for (const [ioK, m2] of koeByE[ie]!) {
        for (let idx1 = 0; idx1 < 16; idx1++) {
          const sRow = (ioCol * 16 + idx1) * nd + ioK * 16
          for (let c2 = 0; c2 < 2; c2++) {
            for (let c1 = 0; c1 < 2; c1++) {
              const w = m2[c1]![c2]!
              if (w.re === 0 && w.im === 0) continue
              for (let f = 0; f < 8; f++) {
                const sr = sInv.re[sRow + c1 * 8 + f]!
                const si = sInv.im[sRow + c1 * 8 + f]!
                skR[idx1 * 16 + c2 * 8 + f] = skR[idx1 * 16 + c2 * 8 + f]! + (sr * w.re - si * w.im)
                skI[idx1 * 16 + c2 * 8 + f] = skI[idx1 * 16 + c2 * 8 + f]! + (sr * w.im + si * w.re)
              }
            }
          }
        }
      }
      const oeR = new Float64Array(256)
      const oeI = new Float64Array(256)
      for (let idx1 = 0; idx1 < 16; idx1++) {
        for (let c = 0; c < 2; c++) {
          for (let f2 = 0; f2 < 8; f2++) {
            let ar = 0
            let ai = 0
            for (let f1 = 0; f1 < 8; f1++) {
              const ainv = -invE[f1]![f2]!
              if (ainv !== 0) {
                ar += skR[idx1 * 16 + c * 8 + f1]! * ainv
                ai += skI[idx1 * 16 + c * 8 + f1]! * ainv
              }
            }
            oeR[idx1 * 16 + c * 8 + f2] = ar
            oeI[idx1 * 16 + c * 8 + f2] = ai
          }
        }
      }
      goeMap.set(ioCol, { re: oeR, im: oeI })
    }
    const geoKoeR = new Float64Array(256)
    for (const [ioK, m2] of koeByE[ie]!) {
      const blk = geoMap.get(ioK)!
      for (let idx1 = 0; idx1 < 16; idx1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          for (let c1 = 0; c1 < 2; c1++) {
            const w = m2[c1]![c2]!
            if (w.re === 0 && w.im === 0) continue
            for (let f = 0; f < 8; f++) {
              const br = blk.re[idx1 * 16 + c1 * 8 + f]!
              const bi = blk.im[idx1 * 16 + c1 * 8 + f]!
              geoKoeR[idx1 * 16 + c2 * 8 + f] = geoKoeR[idx1 * 16 + c2 * 8 + f]! + (br * w.re - bi * w.im)
            }
          }
        }
      }
    }
    const gLoc = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          let val = invE[f1]![f2]!
          for (let fm = 0; fm < 8; fm++) {
            const ainv = -invE[fm]![f2]!
            if (ainv !== 0) val += geoKoeR[(c * 8 + f1) * 16 + c * 8 + fm]! * ainv
          }
          gLoc[f1]![f2] = gLoc[f1]![f2]! + val
        }
      }
    }
    const epsX = lat.eps(xe)
    addSiteBil(gLoc, epsX)
    let trId = 0
    for (let f = 0; f < 8; f++) trId += gLoc[f]![f]!
    rForce[xe]![0] = rForce[xe]![0]! + opts.gSmg * trId
    for (let m = 0; m < 7; m++) {
      let trG = 0
      const gm = OCT_GAMMAS[m]!
      for (let f1 = 0; f1 < 8; f1++) for (let f2 = 0; f2 < 8; f2++) trG += gLoc[f1]![f2]! * gm[f2]![f1]!
      rForce[xe]![m + 1] = rForce[xe]![m + 1]! + opts.gSmg * epsX * trG
    }

    for (let mu = 0; mu < 2; mu++) {
      const [yoF, bcF] = lat.fwd(xe, mu)
      const ioF = local[yoF]!
      const coefF = 0.5 * lat.eta(xe, mu) * bcF
      const uF = qToMat2(cfg.links[lat.linkIdx(xe, mu)]!)
      const uFDag = qToMat2(qConj(cfg.links[lat.linkIdx(xe, mu)]!))
      const bOe = goeMap.get(ioF)!
      const bEo = geoMap.get(ioF)!
      let s00: C64 = C_ZERO
      let s01: C64 = C_ZERO
      let s10: C64 = C_ZERO
      let s11: C64 = C_ZERO
      let t00: C64 = C_ZERO
      let t01: C64 = C_ZERO
      let t10: C64 = C_ZERO
      let t11: C64 = C_ZERO
      for (let f = 0; f < 8; f++) {
        s00 = cAdd(s00, { re: bOe.re[f * 16 + f]!, im: bOe.im[f * 16 + f]! })
        s01 = cAdd(s01, { re: bOe.re[f * 16 + 8 + f]!, im: bOe.im[f * 16 + 8 + f]! })
        s10 = cAdd(s10, { re: bOe.re[(8 + f) * 16 + f]!, im: bOe.im[(8 + f) * 16 + f]! })
        s11 = cAdd(s11, { re: bOe.re[(8 + f) * 16 + 8 + f]!, im: bOe.im[(8 + f) * 16 + 8 + f]! })
        t00 = cAdd(t00, { re: bEo.re[f * 16 + f]!, im: bEo.im[f * 16 + f]! })
        t01 = cAdd(t01, { re: bEo.re[f * 16 + 8 + f]!, im: bEo.im[f * 16 + 8 + f]! })
        t10 = cAdd(t10, { re: bEo.re[(8 + f) * 16 + f]!, im: bEo.im[(8 + f) * 16 + f]! })
        t11 = cAdd(t11, { re: bEo.re[(8 + f) * 16 + 8 + f]!, im: bEo.im[(8 + f) * 16 + 8 + f]! })
      }
      const wF = mat2Add(mat2Mul(uF, [[s00, s01], [s10, s11]]), mat2Mul([[t00, t01], [t10, t11]], uFDag))
      const lF = lat.linkIdx(xe, mu)
      for (let k = 0; k < 3; k++) gForce[lF]![k] = gForce[lF]![k]! + fSgn * coefF * reTrISigma(k, wF)

      const [yoB, bcB] = lat.bwd(xe, mu)
      const ioB = local[yoB]!
      const coefB = 0.5 * lat.eta(yoB, mu) * bcB
      const uB = qToMat2(cfg.links[lat.linkIdx(yoB, mu)]!)
      const uBDag = qToMat2(qConj(cfg.links[lat.linkIdx(yoB, mu)]!))
      const bEoB = geoMap.get(ioB)!
      const bOeB = goeMap.get(ioB)!
      let u00: C64 = C_ZERO
      let u01: C64 = C_ZERO
      let u10: C64 = C_ZERO
      let u11: C64 = C_ZERO
      let v00: C64 = C_ZERO
      let v01: C64 = C_ZERO
      let v10: C64 = C_ZERO
      let v11: C64 = C_ZERO
      for (let f = 0; f < 8; f++) {
        u00 = cAdd(u00, { re: bEoB.re[f * 16 + f]!, im: bEoB.im[f * 16 + f]! })
        u01 = cAdd(u01, { re: bEoB.re[f * 16 + 8 + f]!, im: bEoB.im[f * 16 + 8 + f]! })
        u10 = cAdd(u10, { re: bEoB.re[(8 + f) * 16 + f]!, im: bEoB.im[(8 + f) * 16 + f]! })
        u11 = cAdd(u11, { re: bEoB.re[(8 + f) * 16 + 8 + f]!, im: bEoB.im[(8 + f) * 16 + 8 + f]! })
        v00 = cAdd(v00, { re: bOeB.re[f * 16 + f]!, im: bOeB.im[f * 16 + f]! })
        v01 = cAdd(v01, { re: bOeB.re[f * 16 + 8 + f]!, im: bOeB.im[f * 16 + 8 + f]! })
        v10 = cAdd(v10, { re: bOeB.re[(8 + f) * 16 + f]!, im: bOeB.im[(8 + f) * 16 + f]! })
        v11 = cAdd(v11, { re: bOeB.re[(8 + f) * 16 + 8 + f]!, im: bOeB.im[(8 + f) * 16 + 8 + f]! })
      }
      const wB = mat2Add(mat2Mul(uB, [[u00, u01], [u10, u11]]), mat2Mul([[v00, v01], [v10, v11]], uBDag))
      const lB = lat.linkIdx(yoB, mu)
      for (let k = 0; k < 3; k++) gForce[lB]![k] = gForce[lB]![k]! + fSgn * coefB * reTrISigma(k, wB)
    }
  }
  for (let x = 0; x < lat.vol; x++) {
    const proj = dot8(rForce[x]!, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) rForce[x]![a] = rForce[x]![a]! - proj * cfg.rotors[x]![a]!
  }
  let active4Min = Infinity
  let orth24Max = 0
  let pIdx = 0
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      const val = Math.abs(bilAcc[pIdx]! / (2.0 * lat.vol))
      const isFano1 = (a === 0 && b === 1) || (a === 2 && b === 3) || (a === 4 && b === 5) || (a === 6 && b === 7)
      if (isFano1) active4Min = Math.min(active4Min, val)
      else orth24Max = Math.max(orth24Max, val)
      pIdx++
    }
  }
  return { logAbsDet, phase, gForce, rForce, active4Min, orth24Max }
}

export function probeSmgL6U2TwistSignProblem(twistAngle: number): { readonly sinPhaseAbs: number } {
  const lat = new SmgLattice2D(4)
  const rng = new SplitMix64(0x20260066n)
  const cfg = randomSmgCfg(lat, rng)
  const res = evalSmgSchurAndForces(lat, cfg, { betaG: 2.0, gSmg: 2.0, u2TwistAngle: twistAngle })
  return { sinPhaseAbs: Math.abs(Math.sin(res.phase)) }
}

export function probeSmgL6ForceFdErr(flipGaugeFermion: boolean): number {
  const lat = new SmgLattice2D(4)
  const rng = new SplitMix64(0x6c019a23n)
  const cfg = randomSmgCfg(lat, rng)
  const res = evalSmgSchurAndForces(lat, cfg, { betaG: 2.0, gSmg: 2.5, flipGaugeFermion })
  const pot = (c: SmgCfg): number => {
    let sumP = 0
    for (let x = 0; x < lat.vol; x++) {
      const [x0] = lat.fwd(x, 0)
      const [x1] = lat.fwd(x, 1)
      const p = qMul(qMul(qMul(c.links[lat.linkIdx(x, 0)]!, c.links[lat.linkIdx(x0, 1)]!), qConj(c.links[lat.linkIdx(x1, 0)]!)), qConj(c.links[lat.linkIdx(x, 1)]!))
      sumP += p.a0
    }
    const { logAbsDet } = evalSmgSchurAndForces(lat, c, { betaG: 2.0, gSmg: 2.5 })
    return -2.0 * sumP - logAbsDet
  }
  const eps = 1e-6
  let maxRel = 0
  for (let k = 0; k < 3; k++) {
    const vp = [0, 0, 0]
    const vm = [0, 0, 0]
    vp[k] = eps
    vm[k] = -eps
    const cp: SmgCfg = { links: [...cfg.links], rotors: cfg.rotors }
    const cm: SmgCfg = { links: [...cfg.links], rotors: cfg.rotors }
    cp.links[0] = qNorm(qMul(qFromExp(vp[0]!, vp[1]!, vp[2]!), cfg.links[0]!))
    cm.links[0] = qNorm(qMul(qFromExp(vm[0]!, vm[1]!, vm[2]!), cfg.links[0]!))
    const fd = -(pot(cp) - pot(cm)) / (2.0 * eps)
    maxRel = Math.max(maxRel, Math.abs(res.gForce[0]![k]! - fd) / Math.max(Math.abs(fd), 1.0))
  }
  return maxRel
}

export function probeSmgL4ReversibilityAndBreak(useEuler: boolean): {
  readonly revErr: number
  readonly active4Min: number
  readonly orth24Max: number
} {
  const lat = new SmgLattice2D(4)
  const rng = new SplitMix64(0x9a010001n)
  const cfg0 = randomSmgCfg(lat, rng)
  const stepCfg = (c: SmgCfg, pg: number[][], dt: number, nSteps: number): void => {
    for (let st = 0; st < nSteps; st++) {
      const f0 = evalSmgSchurAndForces(lat, c, { betaG: 2.0, gSmg: 2.5 }).gForce
      if (useEuler) {
        for (let i = 0; i < c.links.length; i++) {
          c.links[i] = qNorm(qMul(qFromExp(dt * pg[i]![0]!, dt * pg[i]![1]!, dt * pg[i]![2]!), c.links[i]!))
          for (let k = 0; k < 3; k++) pg[i]![k] = pg[i]![k]! + dt * f0[i]![k]!
        }
      } else {
        for (let i = 0; i < c.links.length; i++) {
          for (let k = 0; k < 3; k++) pg[i]![k] = pg[i]![k]! + 0.5 * dt * f0[i]![k]!
          c.links[i] = qNorm(qMul(qFromExp(dt * pg[i]![0]!, dt * pg[i]![1]!, dt * pg[i]![2]!), c.links[i]!))
        }
        const f1 = evalSmgSchurAndForces(lat, c, { betaG: 2.0, gSmg: 2.5 }).gForce
        for (let i = 0; i < c.links.length; i++) {
          for (let k = 0; k < 3; k++) pg[i]![k] = pg[i]![k]! + 0.5 * dt * f1[i]![k]!
        }
      }
    }
  }
  const c: SmgCfg = { links: [...cfg0.links], rotors: cfg0.rotors.map((r) => [...r]) }
  const pg = Array.from({ length: c.links.length }, () => [rng.nextNormal(), rng.nextNormal(), rng.nextNormal()])
  stepCfg(c, pg, 0.06, 2)
  for (const v of pg) {
    v[0] = -v[0]!
    v[1] = -v[1]!
    v[2] = -v[2]!
  }
  stepCfg(c, pg, 0.06, 2)
  let revErr = 0
  for (let i = 0; i < c.links.length; i++) {
    const a = cfg0.links[i]!
    const b = c.links[i]!
    revErr = Math.max(revErr, Math.abs(a.a0 - b.a0), Math.abs(a.a1 - b.a1), Math.abs(a.a2 - b.a2), Math.abs(a.a3 - b.a3))
  }
  const brk = evalSmgSchurAndForces(lat, cfg0, { betaG: 2.0, gSmg: 2.5, mBreak: 1.0 })
  return { revErr, active4Min: brk.active4Min, orth24Max: brk.orth24Max }
}

// =================================================================================================
// 5. FULL 22-OBSERVABLE CROSS-LANGUAGE PARITY MICRO-BENCHMARK
// =================================================================================================

export interface ParityMicroBenchmark {
  readonly su2CommutatorNorm: number
  readonly su2SqU1ySm16Re: number
  readonly su2SqU1yQuarkOnlyRe: number
  readonly su2SqU1yBargmannErr: number
  readonly su3CommutatorNorm: number
  readonly su3SqU1ySm16Re: number
  readonly su3SqU1yMissingDrRe: number
  readonly su3CubicSm16Re: number
  readonly su3CubicQuarkOnlyRe: number
  readonly wzCubeFaceMaxAbs: number
  readonly wzCubeSumErr: number
  readonly wittenBpstIndexTrace: number
  readonly wittenCrossingSStar: number
  readonly wittenHolonomyDet: number
  readonly dwAlphaGap: number
  readonly dwDeltaResLs4: number
  readonly dwDeltaResLs16: number
  readonly dwControlM5ZeroLs16: number
  readonly smgL6LogDetRe: number
  readonly smgL6PhaseSinAbs: number
  readonly smgL6GaugeForce00: number
  readonly smgL6RotorForce00: number
}

export function runParityMicroBenchmark(): ParityMicroBenchmark {
  const p1a = probeSu2SqU1y()
  const p1b = probeSu3Channels()
  const p1d = probeWessZumino3Cube(false)
  const p2a = probeWittenBpstSector()
  const dw1 = probe5dDomainWallSlab(1.0)
  const dw0 = probe5dDomainWallSlab(0.0)

  const lat6 = new SmgLattice2D(6)
  const rng = new SplitMix64(0x20260066n)
  const cfg6 = randomSmgCfg(lat6, rng)
  const smg6 = evalSmgSchurAndForces(lat6, cfg6, { betaG: 2.0, gSmg: 2.5 })

  return {
    su2CommutatorNorm: p1a.maxComm,
    su2SqU1ySm16Re: p1a.sm16Re,
    su2SqU1yQuarkOnlyRe: p1a.quarkOnlyRe,
    su2SqU1yBargmannErr: p1a.bargmannErr,
    su3CommutatorNorm: p1b.maxComm,
    su3SqU1ySm16Re: p1b.sm16Su3SqU1yRe,
    su3SqU1yMissingDrRe: p1b.missingDrRe,
    su3CubicSm16Re: p1b.sm16Su3CubicRe,
    su3CubicQuarkOnlyRe: p1b.quarkOnlyCubicRe,
    wzCubeFaceMaxAbs: p1d.maxAbsFace,
    wzCubeSumErr: p1d.sumErr,
    wittenBpstIndexTrace: p2a.indexTraceVal,
    wittenCrossingSStar: p2a.crossingSStar,
    wittenHolonomyDet: p2a.holonomyDet,
    dwAlphaGap: dw1.alphaGap,
    dwDeltaResLs4: dw1.deltaResLs4,
    dwDeltaResLs16: dw1.deltaResLs16,
    dwControlM5ZeroLs16: dw0.deltaResLs16,
    smgL6LogDetRe: smg6.logAbsDet,
    smgL6PhaseSinAbs: Math.abs(Math.sin(smg6.phase)),
    smgL6GaugeForce00: smg6.gForce[0]![0]!,
    smgL6RotorForce00: smg6.rForce[0]![0]!,
  }
}
