// =================================================================================================
// FULL 24D NON-FACTORIZED SL(2, C)^4 EPRL & 2-SIMPLEX GLUING, ZENGINOGLU HYPERBOLOIDAL SCRI^+
// COMPACTIFICATION & BONDI-SACHS MASS LOSS, AND NON-CONFORMAL CURVED 4D D_4 LATTICE OVERLAP
// =================================================================================================
//
// Strictly deterministic (zero random calls, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
//
// Exact 1-to-1 cross-language mirror of
// `code/compute/physics/full-24d-eprl-scri-overlap-rust/src/main.rs` (< 1e-9 parity).
// =================================================================================================

export type RunMode = 'smoke' | 'full'

const PI = Math.PI

function remEuclid(a: number, m: number): number {
  const r = a % m
  return r < 0 ? r + m : r
}

export interface C64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }

function cNew(re: number, im: number): C64 {
  return { re, im }
}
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
function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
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
function cArg(a: C64): number {
  return Math.atan2(a.im, a.re)
}
function cLn(a: C64): C64 {
  return { re: Math.log(cAbs(a)), im: cArg(a) }
}
function cExp(a: C64): C64 {
  const r = Math.exp(a.re)
  return { re: r * Math.cos(a.im), im: r * Math.sin(a.im) }
}
function cSqrt(a: C64): C64 {
  const r = cAbs(a)
  if (r === 0) return C_ZERO
  const ang = 0.5 * cArg(a)
  const sr = Math.sqrt(r)
  return { re: sr * Math.cos(ang), im: sr * Math.sin(ang) }
}

export function gaussLegendre(n: number): { x: Float64Array; w: Float64Array } {
  const x = new Float64Array(n)
  const w = new Float64Array(n)
  const m = (n + 1) >> 1
  for (let i = 0; i < m; i++) {
    let z = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    let pp = 0
    for (let iter = 0; iter < 50; iter++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-15) break
    }
    x[i] = -z
    x[n - 1 - i] = z
    const wi = 2 / ((1 - z * z) * pp * pp)
    w[i] = wi
    w[n - 1 - i] = wi
  }
  return { x, w }
}

function invNormCdf(p: number): number {
  const A0 = -3.969683028665376e1
  const A1 = 2.209460984245205e2
  const A2 = -2.759285104469687e2
  const A3 = 1.383577518672690e2
  const A4 = -3.066479806614716e1
  const A5 = 2.506628277459239e0
  const B0 = -5.447609879822406e1
  const B1 = 1.615858368580409e2
  const B2 = -1.556989798598866e2
  const B3 = 6.680131188771972e1
  const B4 = -1.328068155288572e1
  const C0 = -7.784894002430293e-3
  const C1 = -3.223964580411365e-1
  const C2 = -2.400758277161838e0
  const C3 = -2.549732539343734e0
  const C4 = 4.374664141464968e0
  const C5 = 2.938163982698783e0
  const D0 = 7.784695709041462e-3
  const D1 = 3.224671290700398e-1
  const D2 = 2.445134137142996e0
  const D3 = 3.754408661907416e0
  const P_LOW = 0.02425
  const P_HIGH = 1 - P_LOW

  if (p < P_LOW) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (((((C0 * q + C1) * q + C2) * q + C3) * q + C4) * q + C5) /
      ((((D0 * q + D1) * q + D2) * q + D3) * q + 1)
  } else if (p <= P_HIGH) {
    const q = p - 0.5
    const r = q * q
    return ((((((A0 * r + A1) * r + A2) * r + A3) * r + A4) * r + A5) * q) /
      (((((B0 * r + B1) * r + B2) * r + B3) * r + B4) * r + 1)
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p))
    return -(((((C0 * q + C1) * q + C2) * q + C3) * q + C4) * q + C5) /
      ((((D0 * q + D1) * q + D2) * q + D3) * q + 1)
  }
}

function realSymEigen(n: number, aIn: Float64Array): { eigs: Float64Array; q: Float64Array } {
  const a = new Float64Array(aIn)
  const q = new Float64Array(n * n)
  for (let i = 0; i < n; i++) q[i * n + i] = 1
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let r = p + 1; r < n; r++) {
        const apq = a[p * n + r]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-16) continue
        const app = a[p * n + p]!
        const arr = a[r * n + r]!
        const tau = (arr - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[r * n + r] = arr + t * apq
        a[p * n + r] = 0
        a[r * n + p] = 0
        for (let k = 0; k < n; k++) {
          if (k !== p && k !== r) {
            const akp = a[k * n + p]!
            const akr = a[k * n + r]!
            const np = c * akp - s * akr
            const nr = s * akp + c * akr
            a[k * n + p] = np
            a[p * n + k] = np
            a[k * n + r] = nr
            a[r * n + k] = nr
          }
          const qkp = q[k * n + p]!
          const qkr = q[k * n + r]!
          q[k * n + p] = c * qkp - s * qkr
          q[k * n + r] = s * qkp + c * qkr
        }
      }
    }
    if (maxOff < 1e-15) break
  }
  const eigs = new Float64Array(n)
  for (let i = 0; i < n; i++) eigs[i] = a[i * n + i]!
  for (let i = 1; i < n; i++) {
    let j = i
    while (j > 0 && eigs[j]! < eigs[j - 1]!) {
      const tmpE = eigs[j]!
      eigs[j] = eigs[j - 1]!
      eigs[j - 1] = tmpE
      for (let row = 0; row < n; row++) {
        const tmpQ = q[row * n + j]!
        q[row * n + j] = q[row * n + j - 1]!
        q[row * n + j - 1] = tmpQ
      }
      j--
    }
  }
  return { eigs, q }
}

function complexDetFlat(n: number, reIn: Float64Array, imIn: Float64Array): C64 {
  const re = new Float64Array(reIn)
  const im = new Float64Array(imIn)
  let detRe = 1
  let detIm = 0
  for (let k = 0; k < n; k++) {
    let piv = k
    let maxV = Math.hypot(re[k * n + k]!, im[k * n + k]!)
    for (let i = k + 1; i < n; i++) {
      const v = Math.hypot(re[i * n + k]!, im[i * n + k]!)
      if (v > maxV) {
        maxV = v
        piv = i
      }
    }
    if (maxV < 1e-30) return C_ZERO
    if (piv !== k) {
      for (let j = k; j < n; j++) {
        const tr = re[k * n + j]!
        re[k * n + j] = re[piv * n + j]!
        re[piv * n + j] = tr
        const ti = im[k * n + j]!
        im[k * n + j] = im[piv * n + j]!
        im[piv * n + j] = ti
      }
      detRe = -detRe
      detIm = -detIm
    }
    const dr = re[k * n + k]!
    const di = im[k * n + k]!
    const ndRe = detRe * dr - detIm * di
    const ndIm = detRe * di + detIm * dr
    detRe = ndRe
    detIm = ndIm
    const invD2 = 1 / (dr * dr + di * di)
    for (let i = k + 1; i < n; i++) {
      const ar = re[i * n + k]!
      const ai = im[i * n + k]!
      const fr = (ar * dr + ai * di) * invD2
      const fi = (ai * dr - ar * di) * invD2
      const rowI = i * n
      const rowK = k * n
      for (let j = k + 1; j < n; j++) {
        const kr = re[rowK + j]!
        const ki = im[rowK + j]!
        re[rowI + j] = re[rowI + j]! - (fr * kr - fi * ki)
        im[rowI + j] = im[rowI + j]! - (fr * ki + fi * kr)
      }
    }
  }
  return { re: detRe, im: detIm }
}

function olsFit(xs: readonly number[], ys: readonly number[]): { slope: number; intercept: number; r2: number } {
  const n = xs.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    const x = xs[i]!
    const y = ys[i]!
    sx += x
    sy += y
    sxx += x * x
    sxy += x * y
    syy += y * y
  }
  const denom = n * sxx - sx * sx
  if (Math.abs(denom) < 1e-30) {
    return { slope: 0, intercept: sy / Math.max(1, n), r2: 0 }
  }
  const slope = (n * sxy - sx * sy) / denom
  const intercept = (sy - slope * sx) / n
  const num = n * sxy - sx * sy
  const den = Math.sqrt((n * sxx - sx * sx) * Math.max(0, n * syy - sy * sy))
  const r2 = den > 1e-30 ? (num / den) ** 2 : 0
  return { slope, intercept, r2 }
}

// =================================================================================================
// PART 1: FULL 24D NON-FACTORIZED SL(2, C)^4 EPRL INTEGRAL + 2-SIMPLEX (Delta_4 U Delta_4) GLUING
// =================================================================================================

interface Mat2C {
  readonly m00: C64
  readonly m01: C64
  readonly m10: C64
  readonly m11: C64
}

const MAT2_ID: Mat2C = { m00: C_ONE, m01: C_ZERO, m10: C_ZERO, m11: C_ONE }

function mat2Mul(a: Mat2C, b: Mat2C): Mat2C {
  return {
    m00: cAdd(cMul(a.m00, b.m00), cMul(a.m01, b.m10)),
    m01: cAdd(cMul(a.m00, b.m01), cMul(a.m01, b.m11)),
    m10: cAdd(cMul(a.m10, b.m00), cMul(a.m11, b.m10)),
    m11: cAdd(cMul(a.m10, b.m01), cMul(a.m11, b.m11)),
  }
}

function mat2Dag(a: Mat2C): Mat2C {
  return { m00: cConj(a.m00), m01: cConj(a.m10), m10: cConj(a.m01), m11: cConj(a.m11) }
}

function mat2Act(a: Mat2C, v0: C64, v1: C64): readonly [C64, C64] {
  return [cAdd(cMul(a.m00, v0), cMul(a.m01, v1)), cAdd(cMul(a.m10, v0), cMul(a.m11, v1))]
}

function mat2ExpPauliHolo(a0: C64, a1: C64, a2: C64): Mat2C {
  const z2 = cAdd(cAdd(cMul(a0, a0), cMul(a1, a1)), cMul(a2, a2))
  const r = cAbs(z2)
  let ch: C64
  let shOverZ: C64
  if (r < 1e-12) {
    const z4 = cMul(z2, z2)
    ch = cAdd(cAdd(C_ONE, cScale(z2, 0.5)), cScale(z4, 1 / 24))
    shOverZ = cAdd(cAdd(C_ONE, cScale(z2, 1 / 6)), cScale(z4, 1 / 120))
  } else {
    const z = cSqrt(z2)
    const ez = cExp(z)
    const emz = cExp(cScale(z, -1))
    ch = cScale(cAdd(ez, emz), 0.5)
    shOverZ = cDiv(cScale(cSub(ez, emz), 0.5), z)
  }
  const b0 = cMul(a0, shOverZ)
  const b1 = cMul(a1, shOverZ)
  const b2 = cMul(a2, shOverZ)
  const negIB1 = cNew(b1.im, -b1.re)
  const posIB1 = cNew(-b1.im, b1.re)
  return {
    m00: cAdd(ch, b2),
    m01: cAdd(b0, negIB1),
    m10: cAdd(b0, posIB1),
    m11: cSub(ch, b2),
  }
}

function mat2FromSl2cReal(
  th0: number,
  th1: number,
  th2: number,
  et0: number,
  et1: number,
  et2: number,
): Mat2C {
  return mat2ExpPauliHolo(
    cNew(0.5 * et0, -0.5 * th0),
    cNew(0.5 * et1, -0.5 * th1),
    cNew(0.5 * et2, -0.5 * th2),
  )
}

function shOverZSq(a0: C64, a1: C64, a2: C64): C64 {
  const z2 = cAdd(cAdd(cMul(a0, a0), cMul(a1, a1)), cMul(a2, a2))
  const r = cAbs(z2)
  let ratio: C64
  if (r < 1e-12) {
    ratio = cAdd(cAdd(C_ONE, cScale(z2, 1 / 6)), cScale(cMul(z2, z2), 1 / 120))
  } else {
    const z = cSqrt(z2)
    const sh = cScale(cSub(cExp(z), cExp(cScale(z, -1))), 0.5)
    ratio = cDiv(sh, z)
  }
  return cMul(ratio, ratio)
}

function sl2cHoloPairAndHaar(
  gStar: Mat2C,
  gStarDag: Mat2C,
  th0: C64,
  th1: C64,
  th2: C64,
  et0: C64,
  et1: C64,
  et2: C64,
): { g: Mat2C; gt: Mat2C; haar: C64 } {
  const ith0 = cNew(-th0.im, th0.re)
  const ith1 = cNew(-th1.im, th1.re)
  const ith2 = cNew(-th2.im, th2.re)
  const am0 = cScale(cSub(et0, ith0), 0.5)
  const am1 = cScale(cSub(et1, ith1), 0.5)
  const am2 = cScale(cSub(et2, ith2), 0.5)
  const ap0 = cScale(cAdd(et0, ith0), 0.5)
  const ap1 = cScale(cAdd(et1, ith1), 0.5)
  const ap2 = cScale(cAdd(et2, ith2), 0.5)
  const em = mat2ExpPauliHolo(am0, am1, am2)
  const ep = mat2ExpPauliHolo(ap0, ap1, ap2)
  const g = mat2Mul(gStar, em)
  const gt = mat2Mul(ep, gStarDag)
  const haar = cMul(shOverZSq(am0, am1, am2), shOverZSq(ap0, ap1, ap2))
  return { g, gt, haar }
}

function spinorFromDir(nx0: number, ny0: number, nz0: number): readonly [C64, C64] {
  const norm = Math.sqrt(nx0 * nx0 + ny0 * ny0 + nz0 * nz0)
  const nx = nx0 / norm
  const ny = ny0 / norm
  const nz = nz0 / norm
  const c = Math.sqrt(Math.max(0, 0.5 * (1 + nz)))
  if (c < 1e-12) return [C_ZERO, C_ONE]
  const s = Math.sqrt(Math.max(0, 0.5 * (1 - nz)))
  const phi = Math.atan2(ny, nx)
  return [cNew(c, 0), cScale(cCis(phi), s)]
}

function spinorJConj(v: readonly [C64, C64]): readonly [C64, C64] {
  return [cScale(cConj(v[1]), -1), cConj(v[0])]
}

function spinorDot(u: readonly [C64, C64], v: readonly [C64, C64]): C64 {
  return cAdd(cMul(cConj(u[0]), v[0]), cMul(cConj(u[1]), v[1]))
}

function spinorNormSq(v: readonly [C64, C64]): number {
  return cNormSq(v[0]) + cNormSq(v[1])
}

function holoQuadForm(
  bra0: C64,
  bra1: C64,
  m: Mat2C,
  ket0: C64,
  ket1: C64,
): C64 {
  const mk0 = cAdd(cMul(m.m00, ket0), cMul(m.m01, ket1))
  const mk1 = cAdd(cMul(m.m10, ket0), cMul(m.m11, ket1))
  return cAdd(cMul(bra0, mk0), cMul(bra1, mk1))
}

export interface Boundary4Simplex {
  readonly faces: readonly (readonly [number, number])[]
  readonly spins: readonly number[]
  readonly xiAb: readonly (readonly [C64, C64])[]
  readonly xiAbConj: readonly (readonly [C64, C64])[]
  readonly jXiBa: readonly (readonly [C64, C64])[]
  readonly exactReggeAction: number
  readonly boostDirs: readonly (readonly [number, number, number])[]
  readonly exactBoostRapidity: number
  readonly closureDefect: number
}

export function buildSimplexFromAreas(
  areaBase: number,
  areaSide: number,
  nonClosureTilt: number,
): Boundary4Simplex {
  const sSq = areaBase / (2 * Math.sqrt(3))
  const s = Math.sqrt(sSq)
  const ratioSq = (areaBase / areaSide) ** 2
  const tauSq = Math.max(0, 1 - 6 / ratioSq)
  const tau = Math.sqrt(tauSq)
  const t0 = tau * s

  const verts: readonly (readonly [number, number, number, number])[] = [
    [0, s, s, s],
    [0, s, -s, -s],
    [0, -s, s, -s],
    [0, -s, -s, s],
    [t0, 0, 0, 0],
  ]
  const invS3 = 1 / Math.sqrt(3)
  const uDirs: readonly (readonly [number, number, number])[] = [
    [invS3, invS3, invS3],
    [invS3, -invS3, -invS3],
    [-invS3, invS3, -invS3],
    [-invS3, -invS3, invS3],
  ]
  const gammaB = 1 / Math.sqrt(1 - 3 * tauSq)
  const betaB = Math.sqrt(3) * tau
  const rapidityBase = Math.acosh(gammaB)
  const coshSide = (1 + tauSq) / (1 - 3 * tauSq)
  const rapiditySide = Math.acosh(coshSide)

  const faces: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ]

  const boostToRest = (
    tet: number,
    vec4: readonly [number, number, number, number],
  ): readonly [number, number, number, number] => {
    if (tet === 4 || tau === 0) return vec4
    const u = uDirs[tet]!
    const uDotX = u[0] * vec4[1] + u[1] * vec4[2] + u[2] * vec4[3]
    const tp = gammaB * (vec4[0] - betaB * uDotX)
    const coeff = (gammaB - 1) * uDotX - gammaB * betaB * vec4[0]
    return [tp, vec4[1] + coeff * u[0], vec4[2] + coeff * u[1], vec4[3] + coeff * u[2]]
  }

  const normals: [number, number, number][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => [0, 0, 0]),
  )
  const spins: number[] = new Array<number>(10).fill(0)
  let exactReggeAction = 0

  for (let fi = 0; fi < 10; fi++) {
    const [a, b] = faces[fi]!
    const isBaseFace = b === 4
    const jf = isBaseFace ? areaBase : areaSide
    spins[fi] = jf
    const thetaF = isBaseFace ? rapidityBase : rapiditySide
    exactReggeAction += (isBaseFace ? -1 : 1) * jf * thetaF

    const tri: number[] = []
    for (let v = 0; v < 5; v++) {
      if (v !== a && v !== b) tri.push(v)
    }
    for (const [tet, opp] of [
      [a, b],
      [b, a],
    ] as const) {
      const p0 = boostToRest(tet, verts[tri[0]!]!)
      const p1 = boostToRest(tet, verts[tri[1]!]!)
      const p2 = boostToRest(tet, verts[tri[2]!]!)
      const po = boostToRest(tet, verts[opp]!)
      const e10 = p1[1] - p0[1]
      const e11 = p1[2] - p0[2]
      const e12 = p1[3] - p0[3]
      const e20 = p2[1] - p0[1]
      const e21 = p2[2] - p0[2]
      const e22 = p2[3] - p0[3]
      let c0 = e11 * e22 - e12 * e21
      let c1 = e12 * e20 - e10 * e22
      let c2 = e10 * e21 - e11 * e20
      const cn = Math.sqrt(c0 * c0 + c1 * c1 + c2 * c2)
      c0 /= cn
      c1 /= cn
      c2 /= cn
      const d0 = p0[1] - po[1]
      const d1 = p0[2] - po[2]
      const d2 = p0[3] - po[3]
      if (c0 * d0 + c1 * d1 + c2 * d2 < 0) {
        c0 = -c0
        c1 = -c1
        c2 = -c2
      }
      normals[tet]![opp] = [c0, c1, c2]
    }
  }

  if (Math.abs(nonClosureTilt) > 0) {
    const ct = Math.cos(nonClosureTilt)
    const st = Math.sin(nonClosureTilt)
    for (const [tet, opp] of [
      [0, 1],
      [0, 4],
      [1, 2],
      [1, 4],
      [2, 3],
      [2, 4],
    ] as const) {
      const n = normals[tet]![opp]!
      normals[tet]![opp] = [n[0], ct * n[1] - st * n[2], st * n[1] + ct * n[2]]
    }
  }

  let closureDefect = 0
  for (let a = 0; a < 5; a++) {
    let s0 = 0
    let s1 = 0
    let s2 = 0
    for (let fi = 0; fi < 10; fi++) {
      const [fa, fb] = faces[fi]!
      const sf = spins[fi]!
      if (fa === a) {
        const n = normals[a]![fb]!
        s0 += sf * n[0]
        s1 += sf * n[1]
        s2 += sf * n[2]
      } else if (fb === a) {
        const n = normals[a]![fa]!
        s0 += sf * n[0]
        s1 += sf * n[1]
        s2 += sf * n[2]
      }
    }
    const d = Math.sqrt(s0 * s0 + s1 * s1 + s2 * s2)
    if (d > closureDefect) closureDefect = d
  }

  const xiAb: (readonly [C64, C64])[] = []
  const xiAbConj: (readonly [C64, C64])[] = []
  const jXiBa: (readonly [C64, C64])[] = []
  for (let fi = 0; fi < 10; fi++) {
    const [a, b] = faces[fi]!
    const na = normals[a]![b]!
    const nbRaw = normals[b]![a]!
    const nb0 = b === 4 ? -nbRaw[0] : nbRaw[0]
    const nb1 = b === 4 ? -nbRaw[1] : nbRaw[1]
    const nb2 = b === 4 ? -nbRaw[2] : nbRaw[2]
    const xa = spinorFromDir(na[0], na[1], na[2])
    let jxb = spinorJConj(spinorFromDir(nb0, nb1, nb2))
    const ov = spinorDot(xa, jxb)
    const ovAbs = cAbs(ov)
    if (ovAbs > 1e-12) {
      const ph = cScale(cConj(ov), 1 / ovAbs)
      jxb = [cMul(jxb[0], ph), cMul(jxb[1], ph)]
    }
    xiAb.push(xa)
    xiAbConj.push([cConj(xa[0]), cConj(xa[1])])
    jXiBa.push(jxb)
  }

  return {
    faces,
    spins,
    xiAb,
    xiAbConj,
    jXiBa,
    exactReggeAction,
    boostDirs: uDirs,
    exactBoostRapidity: rapidityBase,
    closureDefect,
  }
}

export function sl2cActionRealSaddle(b: Boundary4Simplex, gs: readonly Mat2C[], gamma: number): C64 {
  let totRe = 0
  let totIm = 0
  for (let fi = 0; fi < 10; fi++) {
    const [a, bb] = b.faces[fi]!
    const gaDag = mat2Dag(gs[a]!)
    const gbDag = mat2Dag(gs[bb]!)
    const gaInvDag: Mat2C = {
      m00: gaDag.m11,
      m01: cScale(gaDag.m01, -1),
      m10: cScale(gaDag.m10, -1),
      m11: gaDag.m00,
    }
    const gbInvDag: Mat2C = {
      m00: gbDag.m11,
      m01: cScale(gbDag.m01, -1),
      m10: cScale(gbDag.m10, -1),
      m11: gbDag.m00,
    }
    const zaRaw = mat2Act(gaInvDag, b.xiAb[fi]![0], b.xiAb[fi]![1])
    const na = Math.sqrt(spinorNormSq(zaRaw))
    const za: readonly [C64, C64] = [cScale(zaRaw[0], 1 / na), cScale(zaRaw[1], 1 / na)]
    const zbRaw = mat2Act(gbInvDag, b.jXiBa[fi]![0], b.jXiBa[fi]![1])
    const nb = Math.sqrt(spinorNormSq(zbRaw))
    const zb: readonly [C64, C64] = [cScale(zbRaw[0], 1 / nb), cScale(zbRaw[1], 1 / nb)]
    const ov = spinorDot(za, zb)
    const ovAbs = cAbs(ov)
    const phase = ovAbs > 1e-15 ? cConj(cScale(ov, 1 / ovAbs)) : C_ONE
    const zm: readonly [C64, C64] = [cAdd(za[0], cMul(zb[0], phase)), cAdd(za[1], cMul(zb[1], phase))]
    const nm = Math.sqrt(spinorNormSq(zm))
    const z: readonly [C64, C64] = nm > 1e-12 ? [cScale(zm[0], 1 / nm), cScale(zm[1], 1 / nm)] : za
    const u = mat2Act(gaDag, z[0], z[1])
    const v = mat2Act(gbDag, z[0], z[1])
    const nu2 = spinorNormSq(u)
    const nv2 = spinorNormSq(v)
    const prod = cMul(spinorDot(b.xiAb[fi]!, u), spinorDot(v, b.jXiBa[fi]!))
    const lnProd = cLn(prod)
    const lnNu = 0.5 * Math.log(nu2)
    const lnNv = 0.5 * Math.log(nv2)
    const sf = b.spins[fi]!
    totRe += 2 * sf * (lnProd.re - lnNu - lnNv)
    totIm += 2 * sf * (lnProd.im + gamma * (lnNu - lnNv))
  }
  return { re: totRe, im: totIm }
}

function cLnGamma(z: C64): C64 {
  const G = 7
  const P = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ]
  const zm1 = cSub(z, C_ONE)
  let x = cNew(P[0]!, 0)
  for (let i = 1; i < 9; i++) {
    x = cAdd(x, cDiv(cNew(P[i]!, 0), cAdd(zm1, cNew(i, 0))))
  }
  const t = cAdd(zm1, cNew(G + 0.5, 0))
  const term1 = cNew(0.5 * Math.log(2 * PI), 0)
  const term2 = cMul(cAdd(zm1, cNew(0.5, 0)), cLn(t))
  return cAdd(cSub(cAdd(term1, term2), t), cLn(x))
}

export function findCriticalRapidity(b: Boundary4Simplex, gamma: number): number {
  const evalRe = (r: number): number => {
    const gs: Mat2C[] = [MAT2_ID, MAT2_ID, MAT2_ID, MAT2_ID, MAT2_ID]
    for (let a = 0; a < 4; a++) {
      const u = b.boostDirs[a]!
      gs[a] = mat2FromSl2cReal(0, 0, 0, r * u[0], r * u[1], r * u[2])
    }
    return sl2cActionRealSaddle(b, gs, gamma).re
  }
  let lo = 0.0
  let hi = 1.6
  const phiG = 0.5 * (Math.sqrt(5) - 1)
  for (let iter = 0; iter < 28; iter++) {
    const m1 = hi - phiG * (hi - lo)
    const m2 = lo + phiG * (hi - lo)
    if (evalRe(m1) < evalRe(m2)) lo = m1
    else hi = m2
  }
  const dh = 2e-3
  const df = (r: number): number =>
    -evalRe(r + 2 * dh) + 8 * evalRe(r + dh) - 8 * evalRe(r - dh) + evalRe(r - 2 * dh)
  let aB = Math.max(0, lo - 1e-4)
  let bB = Math.min(1.6, hi + 1e-4)
  let rCand: number
  if (df(aB) <= 0) rCand = aB
  else if (df(bB) >= 0) rCand = bB
  else {
    for (let iter = 0; iter < 26; iter++) {
      const mid = 0.5 * (aB + bB)
      if (df(mid) > 0) aB = mid
      else bB = mid
    }
    rCand = 0.5 * (aB + bB)
  }
  const f0 = evalRe(0)
  const fc = evalRe(rCand)
  return f0 >= fc - 1e-13 ? 0 : rCand
}

interface FeynmanFaceTable {
  readonly v: Float64Array
  readonly w: Float64Array
  readonly eUHalfRe: Float64Array
  readonly eUHalfIm: Float64Array
  readonly eNegUHalfRe: Float64Array
  readonly eNegUHalfIm: Float64Array
  readonly twoCoshURe: Float64Array
  readonly twoCoshUIm: Float64Array
  readonly refPhaseInvRe: number
  readonly refPhaseInvIm: number
  readonly refPhaseArg: number
}

export interface FeynmanCp1Table {
  readonly alphaShift: number
  readonly faces: readonly FeynmanFaceTable[]
}

export function buildFeynmanCp1TableEx(
  b: Boundary4Simplex,
  gsStar: readonly Mat2C[],
  gamma: number,
  nGlPanel: number,
  highJCore: boolean,
): FeynmanCp1Table {
  const alphaShift = Math.atan(gamma)
  const nFar = Math.max(8, nGlPanel)
  const nMid = Math.max(8, nGlPanel)
  const nCore = highJCore ? Math.max(20, nGlPanel + 10) : Math.max(12, nGlPanel + 4)
  const glF = gaussLegendre(nFar)
  const glM = gaussLegendre(nMid)
  const glC = gaussLegendre(nCore)
  const faces: FeynmanFaceTable[] = []

  for (let fi = 0; fi < 10; fi++) {
    const [a, bb] = b.faces[fi]!
    const ma = mat2Mul(gsStar[a]!, mat2Dag(gsStar[a]!))
    const mb = mat2Mul(gsStar[bb]!, mat2Dag(gsStar[bb]!))
    const adjMa: Mat2C = {
      m00: ma.m11,
      m01: cScale(ma.m01, -1),
      m10: cScale(ma.m10, -1),
      m11: ma.m00,
    }
    const adjMb: Mat2C = {
      m00: mb.m11,
      m01: cScale(mb.m01, -1),
      m10: cScale(mb.m10, -1),
      m11: mb.m00,
    }
    const gtA = mat2Dag(gsStar[a]!)
    const xc = b.xiAbConj[fi]!
    const alpha0 = cAdd(cMul(xc[0], gtA.m00), cMul(xc[1], gtA.m10))
    const alpha1 = cAdd(cMul(xc[0], gtA.m01), cMul(xc[1], gtA.m11))
    const beta = mat2Act(gsStar[bb]!, b.jXiBa[fi]![0], b.jXiBa[fi]![1])
    const numA = holoQuadForm(alpha0, alpha1, adjMa, beta[0], beta[1])
    const numB = holoQuadForm(alpha0, alpha1, adjMb, beta[0], beta[1])
    const trAb = cAdd(
      cAdd(cMul(ma.m00, adjMb.m00), cMul(ma.m01, adjMb.m10)),
      cAdd(cMul(ma.m10, adjMb.m01), cMul(ma.m11, adjMb.m11)),
    )

    let bestV = 0
    let bestRatio = -1
    for (let step = 0; step <= 200; step++) {
      const vv = -5 + (10 * step) / 200
      const u = cNew(vv, -2 * alphaShift)
      const uh = cScale(u, 0.5)
      const numU = cAdd(cMul(cExp(uh), numA), cMul(cExp(cScale(uh, -1)), numB))
      const denU = cAdd(cAdd(cExp(u), cExp(cScale(u, -1))), trAb)
      const denAbs = cAbs(denU)
      if (denAbs > 1e-15) {
        const ratio = cAbs(numU) / denAbs
        if (ratio > bestRatio) {
          bestRatio = ratio
          bestV = vv
        }
      }
    }
    const vCenter = bestV

    const u0H = cNew(0.5 * vCenter, -alphaShift)
    const num0 = cAdd(cMul(cExp(u0H), numA), cMul(cExp(cScale(u0H, -1)), numB))
    const na0 = cAbs(num0)
    const refInv = na0 > 1e-15 ? cScale(cConj(num0), 1 / na0) : C_ONE
    const refArg = na0 > 1e-15 ? cArg(num0) : 0

    const panels: readonly (readonly [number, number, number])[] = highJCore
      ? [
          [vCenter - 5.0, vCenter - 1.5, 1],
          [vCenter - 1.5, vCenter - 0.75, 2],
          [vCenter - 0.75, vCenter, 2],
          [vCenter, vCenter + 0.75, 2],
          [vCenter + 0.75, vCenter + 1.5, 2],
          [vCenter + 1.5, vCenter + 5.0, 1],
        ]
      : [
          [vCenter - 12.0, vCenter - 5.0, 0],
          [vCenter - 5.0, vCenter - 1.5, 1],
          [vCenter - 1.5, vCenter, 2],
          [vCenter, vCenter + 1.5, 2],
          [vCenter + 1.5, vCenter + 5.0, 1],
          [vCenter + 5.0, vCenter + 12.0, 0],
        ]
    const tot = highJCore ? 2 * nMid + 4 * nCore : 2 * nFar + 2 * nMid + 2 * nCore
    const v = new Float64Array(tot)
    const w = new Float64Array(tot)
    const eUHalfRe = new Float64Array(tot)
    const eUHalfIm = new Float64Array(tot)
    const eNegUHalfRe = new Float64Array(tot)
    const eNegUHalfIm = new Float64Array(tot)
    const twoCoshURe = new Float64Array(tot)
    const twoCoshUIm = new Float64Array(tot)
    let pos = 0
    for (const [lo, hi, kind] of panels) {
      const gl = kind === 0 ? glF : kind === 1 ? glM : glC
      const mid = 0.5 * (lo + hi)
      const half = 0.5 * (hi - lo)
      for (let i = 0; i < gl.x.length; i++) {
        const vi = mid + half * gl.x[i]!
        const wi = half * gl.w[i]!
        const u = cNew(vi, -2 * alphaShift)
        const uh = cScale(u, 0.5)
        const euh = cExp(uh)
        const enuh = cExp(cScale(uh, -1))
        const tc = cAdd(cExp(u), cExp(cScale(u, -1)))
        v[pos] = vi
        w[pos] = wi
        eUHalfRe[pos] = euh.re
        eUHalfIm[pos] = euh.im
        eNegUHalfRe[pos] = enuh.re
        eNegUHalfIm[pos] = enuh.im
        twoCoshURe[pos] = tc.re
        twoCoshUIm[pos] = tc.im
        pos++
      }
    }
    faces.push({
      v,
      w,
      eUHalfRe,
      eUHalfIm,
      eNegUHalfRe,
      eNegUHalfIm,
      twoCoshURe,
      twoCoshUIm,
      refPhaseInvRe: refInv.re,
      refPhaseInvIm: refInv.im,
      refPhaseArg: refArg,
    })
  }
  return { alphaShift, faces }
}

function evalHoloCp1VertexMultiLambda(
  b: Boundary4Simplex,
  tbl: FeynmanCp1Table,
  gs: readonly Mat2C[],
  gTildes: readonly Mat2C[],
  gamma: number,
  lambdas: readonly number[],
  lnInvBetaTable: readonly Float64Array[], // [fi] -> flat [re0, im0, re1, im1, ...]
): C64[] {
  const nLam = lambdas.length
  const vpRe = new Float64Array(nLam)
  const vpIm = new Float64Array(nLam)
  vpRe.fill(1)
  const mMats: Mat2C[] = [
    mat2Mul(gs[0]!, gTildes[0]!),
    mat2Mul(gs[1]!, gTildes[1]!),
    mat2Mul(gs[2]!, gTildes[2]!),
    mat2Mul(gs[3]!, gTildes[3]!),
    mat2Mul(gs[4]!, gTildes[4]!),
  ]
  const fsRe = new Float64Array(nLam)
  const fsIm = new Float64Array(nLam)
  const neg2GammaAlpha = -2 * gamma * tbl.alphaShift

  for (let fi = 0; fi < 10; fi++) {
    const [a, bb] = b.faces[fi]!
    const j0 = b.spins[fi]!
    const ft = tbl.faces[fi]!
    const nV = ft.v.length
    const lnBetaF = lnInvBetaTable[fi]!
    fsRe.fill(0)
    fsIm.fill(0)

    const gtA = gTildes[a]!
    const xc = b.xiAbConj[fi]!
    const alpha0 = cAdd(cMul(xc[0], gtA.m00), cMul(xc[1], gtA.m10))
    const alpha1 = cAdd(cMul(xc[0], gtA.m01), cMul(xc[1], gtA.m11))
    const beta = mat2Act(gs[bb]!, b.jXiBa[fi]![0], b.jXiBa[fi]![1])
    const ma = mMats[a]!
    const mb = mMats[bb]!
    const adjMa: Mat2C = {
      m00: ma.m11,
      m01: cScale(ma.m01, -1),
      m10: cScale(ma.m10, -1),
      m11: ma.m00,
    }
    const adjMb: Mat2C = {
      m00: mb.m11,
      m01: cScale(mb.m01, -1),
      m10: cScale(mb.m10, -1),
      m11: mb.m00,
    }
    const numA = holoQuadForm(alpha0, alpha1, adjMa, beta[0], beta[1])
    const numB = holoQuadForm(alpha0, alpha1, adjMb, beta[0], beta[1])
    const trAb = cAdd(
      cAdd(cMul(ma.m00, adjMb.m00), cMul(ma.m01, adjMb.m10)),
      cAdd(cMul(ma.m10, adjMb.m01), cMul(ma.m11, adjMb.m11)),
    )
    const naRe = numA.re
    const naIm = numA.im
    const nbRe = numB.re
    const nbIm = numB.im
    const trRe = trAb.re
    const trIm = trAb.im
    const rInvRe = ft.refPhaseInvRe
    const rInvIm = ft.refPhaseInvIm
    const rArg = ft.refPhaseArg

    const vArr = ft.v
    const wArr = ft.w
    const euhReArr = ft.eUHalfRe
    const euhImArr = ft.eUHalfIm
    const enuhReArr = ft.eNegUHalfRe
    const enuhImArr = ft.eNegUHalfIm
    const tcReArr = ft.twoCoshURe
    const tcImArr = ft.twoCoshUIm

    for (let qi = 0; qi < nV; qi++) {
      const vi = vArr[qi]!
      const wt = wArr[qi]!
      const er = euhReArr[qi]!
      const ei = euhImArr[qi]!
      const nr = enuhReArr[qi]!
      const ni = enuhImArr[qi]!
      const numRe = er * naRe - ei * naIm + (nr * nbRe - ni * nbIm)
      const numIm = er * naIm + ei * naRe + (nr * nbIm + ni * nbRe)
      const denRe = tcReArr[qi]! + trRe
      const denIm = tcImArr[qi]! + trIm
      const numAbs = Math.hypot(numRe, numIm)
      const denAbs = Math.hypot(denRe, denIm)
      if (numAbs < 1e-30 || denAbs < 1e-30) continue
      const rotRe = numRe * rInvRe - numIm * rInvIm
      const rotIm = numRe * rInvIm + numIm * rInvRe
      const lnNumRe = Math.log(Math.hypot(rotRe, rotIm))
      const lnNumIm = Math.atan2(rotIm, rotRe) + rArg
      const lnDenRe = Math.log(denAbs)
      const lnDenIm = Math.atan2(denIm, denRe)
      const sjRe = neg2GammaAlpha + 2 * (lnNumRe - lnDenRe)
      const sjIm = -gamma * vi + 2 * (lnNumIm - lnDenIm)
      for (let li = 0; li < nLam; li++) {
        const j = lambdas[li]! * j0
        const expRe = sjRe * j - lnDenRe + lnBetaF[2 * li]!
        const expIm = sjIm * j - lnDenIm + lnBetaF[2 * li + 1]!
        if (expRe > -600 && expRe < 600) {
          const mag = Math.exp(expRe) * wt
          fsRe[li] = fsRe[li]! + mag * Math.cos(expIm)
          fsIm[li] = fsIm[li]! + mag * Math.sin(expIm)
        }
      }
    }
    for (let li = 0; li < nLam; li++) {
      const ar = vpRe[li]!
      const ai = vpIm[li]!
      const br = fsRe[li]!
      const bi = fsIm[li]!
      vpRe[li] = ar * br - ai * bi
      vpIm[li] = ar * bi + ai * br
    }
  }
  const out: C64[] = new Array<C64>(nLam)
  for (let li = 0; li < nLam; li++) {
    out[li] = { re: vpRe[li]!, im: vpIm[li]! }
  }
  return out
}

function precomputeLnInvBeta(
  b: Boundary4Simplex,
  gamma: number,
  lambdas: readonly number[],
): Float64Array[] {
  const nLam = lambdas.length
  const out: Float64Array[] = []
  for (let fi = 0; fi < 10; fi++) {
    const j0 = b.spins[fi]!
    const arr = new Float64Array(2 * nLam)
    for (let li = 0; li < nLam; li++) {
      const j = lambdas[li]! * j0
      const p = cNew(j + 1, -j * gamma)
      const q = cNew(j + 1, j * gamma)
      const pq = cNew(2 * j + 2, 0)
      const v = cSub(cSub(cLnGamma(pq), cLnGamma(p)), cLnGamma(q))
      arr[2 * li] = v.re
      arr[2 * li + 1] = v.im
    }
    out.push(arr)
  }
  return out
}

const PRIMES_48: readonly number[] = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37,
  41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89,
  97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151,
  157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223,
]

export function buildQmc24dGaussExpPoints(
  nPts: number,
  alphaExp: number,
): { gaussPts: Float64Array[]; expPts: Float64Array[] } {
  const alphas = new Float64Array(48)
  for (let d = 0; d < 48; d++) {
    const s = Math.sqrt(PRIMES_48[d]!)
    alphas[d] = s - Math.floor(s)
  }
  const gaussPts: Float64Array[] = []
  const expPts: Float64Array[] = []
  for (let k = 0; k < nPts; k++) {
    const kf = k + 1
    const z = new Float64Array(24)
    let zNormSq = 0
    for (let d = 0; d < 24; d++) {
      const x = 0.5 + kf * alphas[d]!
      const u = Math.min(1 - 1e-6, Math.max(1e-6, x - Math.floor(x)))
      const val = invNormCdf(u)
      z[d] = val
      zNormSq += val * val
    }
    let r1 = 0
    for (let d = 24; d < 48; d++) {
      const x = 0.5 + kf * alphas[d]!
      const u = Math.min(1 - 1e-6, Math.max(1e-6, x - Math.floor(x)))
      r1 += -Math.log(u)
    }
    const scaleE = r1 / alphaExp / Math.max(1e-15, Math.sqrt(zNormSq))
    const ye = new Float64Array(24)
    for (let d = 0; d < 24; d++) ye[d] = z[d]! * scaleE
    gaussPts.push(z)
    expPts.push(ye)
  }
  return { gaussPts, expPts }
}

export interface Thimble24Data {
  readonly tRe: Float64Array
  readonly tIm: Float64Array
  readonly hessianDetAbs: number
}

export function build24dLefschetzThimble(
  b: Boundary4Simplex,
  tbl: FeynmanCp1Table,
  gsStar: readonly Mat2C[],
  gamma: number,
  lamRef: number,
): Thimble24Data {
  const gsStarDag: Mat2C[] = [
    mat2Dag(gsStar[0]!),
    mat2Dag(gsStar[1]!),
    mat2Dag(gsStar[2]!),
    mat2Dag(gsStar[3]!),
    mat2Dag(gsStar[4]!),
  ]
  const lamArr = [lamRef]
  const lnBetaRef = precomputeLnInvBeta(b, gamma, lamArr)
  const evalK = (x: Float64Array): C64 => {
    const gs: Mat2C[] = [gsStar[0]!, gsStar[1]!, gsStar[2]!, gsStar[3]!, gsStar[4]!]
    const gts: Mat2C[] = [gsStarDag[0]!, gsStarDag[1]!, gsStarDag[2]!, gsStarDag[3]!, gsStarDag[4]!]
    let haarTot = C_ONE
    for (let a = 0; a < 4; a++) {
      const { g, gt, haar } = sl2cHoloPairAndHaar(
        gsStar[a]!,
        gsStarDag[a]!,
        cNew(x[a * 6]!, 0),
        cNew(x[a * 6 + 1]!, 0),
        cNew(x[a * 6 + 2]!, 0),
        cNew(x[a * 6 + 3]!, 0),
        cNew(x[a * 6 + 4]!, 0),
        cNew(x[a * 6 + 5]!, 0),
      )
      gs[a] = g
      gts[a] = gt
      haarTot = cMul(haarTot, haar)
    }
    const kv = evalHoloCp1VertexMultiLambda(b, tbl, gs, gts, gamma, lamArr, lnBetaRef)[0]!
    return cMul(kv, haarTot)
  }

  const zeroX = new Float64Array(24)
  const val0 = evalK(zeroX)
  const evalS = (x: Float64Array): C64 => cScale(cLn(cDiv(evalK(x), val0)), 1 / lamRef)

  const eps = 8e-3
  const invEps2 = 1 / (eps * eps)
  const hRe = new Float64Array(24 * 24)
  const hIm = new Float64Array(24 * 24)
  const xBuf = new Float64Array(24)

  for (let i = 0; i < 24; i++) {
    xBuf.fill(0)
    xBuf[i] = eps
    const sp = evalS(xBuf)
    xBuf[i] = -eps
    const sm = evalS(xBuf)
    hRe[i * 24 + i] = (sp.re + sm.re) * invEps2
    hIm[i * 24 + i] = (sp.im + sm.im) * invEps2
  }
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      xBuf.fill(0)
      xBuf[i] = eps
      xBuf[j] = eps
      const spp = evalS(xBuf)
      xBuf[j] = -eps
      const spm = evalS(xBuf)
      xBuf[i] = -eps
      xBuf[j] = eps
      const smp = evalS(xBuf)
      xBuf[j] = -eps
      const smm = evalS(xBuf)
      const vr = (spp.re - spm.re - smp.re + smm.re) * 0.25 * invEps2
      const vi = (spp.im - spm.im - smp.im + smm.im) * 0.25 * invEps2
      hRe[i * 24 + j] = vr
      hIm[i * 24 + j] = vi
      hRe[j * 24 + i] = vr
      hIm[j * 24 + i] = vi
    }
  }
  const detH = complexDetFlat(24, hRe, hIm)

  const aMat = new Float64Array(24 * 24)
  const bMat = new Float64Array(24 * 24)
  for (let i = 0; i < 24 * 24; i++) {
    aMat[i] = -hRe[i]!
    bMat[i] = hIm[i]!
  }
  const { eigs: aEigs, q: qa } = realSymEigen(24, aMat)
  const aInvSqrt = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = 0
      for (let k = 0; k < 24; k++) {
        const d = 1 / Math.sqrt(Math.max(1e-3, aEigs[k]!))
        s += qa[i * 24 + k]! * d * qa[j * 24 + k]!
      }
      aInvSqrt[i * 24 + j] = s
    }
  }
  const tmp = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = 0
      for (let k = 0; k < 24; k++) s += aInvSqrt[i * 24 + k]! * bMat[k * 24 + j]!
      tmp[i * 24 + j] = s
    }
  }
  const mMat = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = 0
      for (let k = 0; k < 24; k++) s += tmp[i * 24 + k]! * aInvSqrt[k * 24 + j]!
      mMat[i * 24 + j] = s
    }
  }
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      const avg = 0.5 * (mMat[i * 24 + j]! + mMat[j * 24 + i]!)
      mMat[i * 24 + j] = avg
      mMat[j * 24 + i] = avg
    }
  }
  const { eigs: muEigs, q: qm } = realSymEigen(24, mMat)
  const cRe = new Float64Array(24 * 24)
  const cIm = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 24; k++) {
        const mu = muEigs[k]!
        const rad = (1 + mu * mu) ** -0.25
        const ang = 0.5 * Math.atan(mu)
        const qij = qm[i * 24 + k]! * qm[j * 24 + k]!
        sr += qij * rad * Math.cos(ang)
        si += qij * rad * Math.sin(ang)
      }
      cRe[i * 24 + j] = sr
      cIm[i * 24 + j] = si
    }
  }
  const tRe = new Float64Array(24 * 24)
  const tIm = new Float64Array(24 * 24)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 24; k++) {
        const aik = aInvSqrt[i * 24 + k]!
        sr += aik * cRe[k * 24 + j]!
        si += aik * cIm[k * 24 + j]!
      }
      tRe[i * 24 + j] = sr
      tIm[i * 24 + j] = si
    }
  }
  return { tRe, tIm, hessianDetAbs: cAbs(detH) }
}

export function integrate24dThimbleMis(
  b: Boundary4Simplex,
  tbl: FeynmanCp1Table,
  gsStar: readonly Mat2C[],
  thimble: Thimble24Data,
  gamma: number,
  lambdas: readonly number[],
  gaussPts: readonly Float64Array[],
  expPts: readonly Float64Array[],
  sigmaStrata: readonly number[],
  alphaExp: number,
  thimbleTau: number,
  betaNl: number,
  dropJacobianMutant: boolean,
): { amps: C64[]; avgPhase: number; meanJac: number } {
  const gsStarDag: Mat2C[] = [
    mat2Dag(gsStar[0]!),
    mat2Dag(gsStar[1]!),
    mat2Dag(gsStar[2]!),
    mat2Dag(gsStar[3]!),
    mat2Dag(gsStar[4]!),
  ]
  const nLam = lambdas.length
  const nGauss = sigmaStrata.length
  const nStrata = nGauss + 1
  const sumRe = new Float64Array(nLam)
  const sumIm = new Float64Array(nLam)
  let sumAbsMid = 0
  let sumJacAbs = 0
  const midLi = nLam >> 1
  const lnBetaTable = precomputeLnInvBeta(b, gamma, lambdas)

  const logNormG = new Float64Array(nGauss)
  const inv2s2G = new Float64Array(nGauss)
  for (let m = 0; m < nGauss; m++) {
    const s2 = sigmaStrata[m]! * sigmaStrata[m]!
    logNormG[m] = -12 * Math.log(2 * PI * s2)
    inv2s2G[m] = 0.5 / s2
  }
  let ln11Over223 = -Math.log(2)
  for (let k = 12; k <= 23; k++) ln11Over223 -= Math.log(k)
  const logNormExp = 24 * Math.log(alphaExp) + ln11Over223 - 12 * Math.log(PI)

  const etaNl = new Float64Array(24)
  for (let k = 0; k < 24; k++) etaNl[k] = Math.sin(k + 1)

  const jacRe = new Float64Array(24 * 24)
  const jacIm = new Float64Array(24 * 24)
  const zRe = new Float64Array(24)
  const zIm = new Float64Array(24)
  const qVec = new Float64Array(24)
  const vIm = new Float64Array(24)
  const dvDy = new Float64Array(24 * 24)
  const vDotDvTet = [
    new Float64Array(24),
    new Float64Array(24),
    new Float64Array(24),
    new Float64Array(24),
  ]
  const y = new Float64Array(24)
  const lps = new Float64Array(8)
  const v2Tet = new Float64Array(4)
  const gTet = new Float64Array(4)
  const dgTet = new Float64Array(4)
  const tRe = thimble.tRe
  const tIm = thimble.tIm
  const invMTetSq = 1 / (0.7 * 0.7)
  let totalSamples = 0

  for (let sIdx = 0; sIdx < nStrata; sIdx++) {
    const isExp = sIdx === nGauss
    const ptsSlice = isExp ? expPts : gaussPts
    const sig = isExp ? 1 : sigmaStrata[sIdx]!
    for (let pi = 0; pi < ptsSlice.length; pi++) {
      const baseU = ptsSlice[pi]!
      for (const sgn of [1, -1] as const) {
        let r2 = 0
        const sgnSig = sgn * sig
        for (let k = 0; k < 24; k++) {
          const v = sgnSig * baseU[k]!
          y[k] = v
          r2 += v * v
        }
        const rNorm = Math.sqrt(r2)

        let maxLp = -Infinity
        for (let m = 0; m < nGauss; m++) {
          const lp = logNormG[m]! - r2 * inv2s2G[m]!
          lps[m] = lp
          if (lp > maxLp) maxLp = lp
        }
        const lpE = logNormExp - alphaExp * rNorm
        lps[nGauss] = lpE
        if (lpE > maxLp) maxLp = lpE
        let pSum = 0
        for (let m = 0; m < nStrata; m++) pSum += Math.exp(lps[m]! - maxLp)
        const invPMix = nStrata / (pSum * Math.exp(maxLp))

        const invD = 1 / (1 + r2)
        const invD2 = invD * invD
        for (let a = 0; a < 24; a++) {
          const nxt = (a + 1) % 24
          const ya = y[a]!
          const yn = y[nxt]!
          qVec[a] = etaNl[a]! * (ya * ya - yn * yn)
        }
        v2Tet.fill(0)
        for (let a = 0; a < 24; a++) {
          let vi = betaNl * qVec[a]! * invD
          const rowOff = a * 24
          for (let bIdx = 0; bIdx < 24; bIdx++) {
            vi += thimbleTau * tIm[rowOff + bIdx]! * y[bIdx]!
          }
          vIm[a] = vi
          const tt = (a / 6) | 0
          v2Tet[tt] = v2Tet[tt]! + vi * vi
        }
        for (let t = 0; t < 4; t++) {
          const g = 1 / (1 + v2Tet[t]! * invMTetSq)
          gTet[t] = g
          dgTet[t] = -2 * g * g * invMTetSq
        }
        for (let a = 0; a < 24; a++) {
          let zr = 0
          const rowOff = a * 24
          for (let bIdx = 0; bIdx < 24; bIdx++) zr += tRe[rowOff + bIdx]! * y[bIdx]!
          zRe[a] = zr
          zIm[a] = gTet[(a / 6) | 0]! * vIm[a]!
        }

        let detJ = C_ONE
        if (!dropJacobianMutant) {
          for (let t = 0; t < 4; t++) vDotDvTet[t]!.fill(0)
          for (let a = 0; a < 24; a++) {
            const t = (a / 6) | 0
            const rowOff = a * 24
            const nxt = (a + 1) % 24
            const qa = qVec[a]!
            const va = vIm[a]!
            const vdd = vDotDvTet[t]!
            for (let bIdx = 0; bIdx < 24; bIdx++) {
              let dvi = thimbleTau * tIm[rowOff + bIdx]!
              if (betaNl !== 0) {
                let dq = 0
                if (bIdx === a) dq += 2 * etaNl[a]! * y[a]!
                if (bIdx === nxt) dq -= 2 * etaNl[a]! * y[nxt]!
                dvi += betaNl * (dq * invD - 2 * qa * y[bIdx]! * invD2)
              }
              dvDy[rowOff + bIdx] = dvi
              vdd[bIdx] = vdd[bIdx]! + va * dvi
            }
          }
          for (let a = 0; a < 24; a++) {
            const t = (a / 6) | 0
            const g = gTet[t]!
            const dg = dgTet[t]!
            const rowOff = a * 24
            const va = vIm[a]!
            const vdd = vDotDvTet[t]!
            for (let bIdx = 0; bIdx < 24; bIdx++) {
              jacRe[rowOff + bIdx] = tRe[rowOff + bIdx]!
              jacIm[rowOff + bIdx] = g * dvDy[rowOff + bIdx]! + dg * va * vdd[bIdx]!
            }
          }
          detJ = complexDetFlat(24, jacRe, jacIm)
        }
        sumJacAbs += cAbs(detJ)

        const gs: Mat2C[] = [gsStar[0]!, gsStar[1]!, gsStar[2]!, gsStar[3]!, gsStar[4]!]
        const gts: Mat2C[] = [gsStarDag[0]!, gsStarDag[1]!, gsStarDag[2]!, gsStarDag[3]!, gsStarDag[4]!]
        let haarTot = C_ONE
        for (let a = 0; a < 4; a++) {
          const o = a * 6
          const { g, gt, haar } = sl2cHoloPairAndHaar(
            gsStar[a]!,
            gsStarDag[a]!,
            cNew(zRe[o]!, zIm[o]!),
            cNew(zRe[o + 1]!, zIm[o + 1]!),
            cNew(zRe[o + 2]!, zIm[o + 2]!),
            cNew(zRe[o + 3]!, zIm[o + 3]!),
            cNew(zRe[o + 4]!, zIm[o + 4]!),
            cNew(zRe[o + 5]!, zIm[o + 5]!),
          )
          gs[a] = g
          gts[a] = gt
          haarTot = cMul(haarTot, haar)
        }
        const weightC = cScale(cMul(detJ, haarTot), invPMix)
        const verts = evalHoloCp1VertexMultiLambda(b, tbl, gs, gts, gamma, lambdas, lnBetaTable)
        for (let li = 0; li < nLam; li++) {
          const v = verts[li]!
          const cr = v.re * weightC.re - v.im * weightC.im
          const ci = v.re * weightC.im + v.im * weightC.re
          sumRe[li] = sumRe[li]! + cr
          sumIm[li] = sumIm[li]! + ci
          if (li === midLi) sumAbsMid += Math.hypot(cr, ci)
        }
        totalSamples++
      }
    }
  }

  const invTot = 1 / totalSamples
  const amps: C64[] = new Array<C64>(nLam)
  for (let li = 0; li < nLam; li++) {
    amps[li] = { re: sumRe[li]! * invTot, im: sumIm[li]! * invTot }
  }
  const avgPhase = cAbs(amps[midLi]!) / Math.max(1e-300, sumAbsMid * invTot)
  const meanJac = sumJacAbs * invTot
  return { amps, avgPhase, meanJac }
}

export interface Full24DLambdaRow {
  readonly lambda: number
  readonly ampPlusRe: number
  readonly ampPlusIm: number
  readonly ampPlusAbs: number
  readonly ampPlusArg: number
  readonly ampMinusAbs: number
  readonly ampFullRe: number
  readonly ampFullAbs: number
  readonly lambda12ScaledPlusAbs: number
  readonly lambda12ScaledFullRe: number
}

export interface TwoSimplexGluingReport {
  readonly gamma: number
  readonly areaSide1: number
  readonly areaSide2: number
  readonly jBulkCenter: number
  readonly exactTheta1: number
  readonly exactTheta2: number
  readonly exactGluedDihedralSum: number
  readonly exactCrossOrientationDiff: number
  readonly schlafliIdentityErr: number
  readonly extractedPeakThetaExt: number
  readonly peakThetaRelErr: number
  readonly ampMatchedZeroMismatch: number
  readonly ampDetuned035: number
  readonly ampDetuned060: number
  readonly matchedToDetunedRatio: number
  readonly ampFullBranchAtSum: number
  readonly ampFullBranchAtDiff: number
  readonly ampFullBranchAtDetuned: number
  readonly fullBranchSumToDetunedRatio: number
}

export interface Part1Full24DEprlReport {
  readonly gamma: number
  readonly nQmcSamples: number
  readonly exactGammaRegge: number
  readonly saddleRapidity: number
  readonly exactRapidityErr: number
  readonly hessianDetAbs: number
  readonly thimbleAvgPhase: number
  readonly meanAbsJacobianDet: number
  readonly cauchyContourRelDiff: number
  readonly powerLawSlope24d: number
  readonly slopeRelErrFromNeg12: number
  readonly freqExtracted: number
  readonly freqRelErr: number
  readonly twoOrientationCosineRelErr: number
  readonly parityConjRelErr: number
  readonly lorentzianRows: readonly Full24DLambdaRow[]
  readonly nonClosureDefect: number
  readonly nonClosureReAction: number
  readonly nonClosureLambda12DecayFactor: number
  readonly nonClosureRows: readonly Full24DLambdaRow[]
  readonly twoSimplexGluing: TwoSimplexGluingReport
}

export function makeBoostedGs(b: Boundary4Simplex, r: number): Mat2C[] {
  const gs: Mat2C[] = [MAT2_ID, MAT2_ID, MAT2_ID, MAT2_ID, MAT2_ID]
  for (let a = 0; a < 4; a++) {
    const u = b.boostDirs[a]!
    gs[a] = mat2FromSl2cReal(0, 0, 0, r * u[0], r * u[1], r * u[2])
  }
  return gs
}

export function runPart1Full24dEprl(isSmoke: boolean): Part1Full24DEprlReport {
  const gamma = 0.35
  const lambdas = [10, 14, 18, 22]
  const sigmaStrata = [1 / Math.sqrt(10), 1 / Math.sqrt(14), 1 / Math.sqrt(18), 1 / Math.sqrt(22)]
  const nLat = isSmoke ? 257 : 509
  const nGlPanel = isSmoke ? 8 : 10
  const alphaExp = 16.0
  const { gaussPts, expPts } = buildQmc24dGaussExpPoints(nLat, alphaExp)
  const nQmcSamples = (sigmaStrata.length + 1) * 2 * gaussPts.length

  const bLor = buildSimplexFromAreas(5.5, 2.0, 0.0)
  const rStar = findCriticalRapidity(bLor, gamma)
  const exactRapidityErr = Math.abs(rStar - bLor.exactBoostRapidity)
  const gsPlus = makeBoostedGs(bLor, rStar)
  const gsMinus = makeBoostedGs(bLor, -rStar)

  const tblPlus = buildFeynmanCp1TableEx(bLor, gsPlus, gamma, nGlPanel, true)
  const tblMinus = buildFeynmanCp1TableEx(bLor, gsMinus, gamma, nGlPanel, true)
  const thimblePlus = build24dLefschetzThimble(bLor, tblPlus, gsPlus, gamma, 14.0)
  const thimbleMinus = build24dLefschetzThimble(bLor, tblMinus, gsMinus, gamma, 14.0)

  const { amps: ampsPlus, avgPhase, meanJac } = integrate24dThimbleMis(
    bLor,
    tblPlus,
    gsPlus,
    thimblePlus,
    gamma,
    lambdas,
    gaussPts,
    expPts,
    sigmaStrata,
    alphaExp,
    1.0,
    0.015,
    false,
  )
  const { amps: ampsMinus } = integrate24dThimbleMis(
    bLor,
    tblMinus,
    gsMinus,
    thimbleMinus,
    gamma,
    lambdas,
    gaussPts,
    expPts,
    sigmaStrata,
    alphaExp,
    1.0,
    -0.015,
    false,
  )
  const { amps: ampsAlt } = integrate24dThimbleMis(
    bLor,
    tblPlus,
    gsPlus,
    thimblePlus,
    gamma,
    [14.0],
    gaussPts,
    expPts,
    sigmaStrata,
    alphaExp,
    0.85,
    0.0,
    false,
  )
  const cauchyContourRelDiff =
    cAbs(cSub(ampsAlt[0]!, ampsPlus[1]!)) / Math.max(1e-30, cAbs(ampsPlus[1]!))

  const lorRows: Full24DLambdaRow[] = []
  let parityConjRelErr = 0
  for (let i = 0; i < lambdas.length; i++) {
    const lam = lambdas[i]!
    const ap = ampsPlus[i]!
    const am = ampsMinus[i]!
    const af = cAdd(ap, am)
    const l12 = lam ** 12
    const pErr = cAbs(cSub(am, cConj(ap))) / Math.max(1e-30, cAbs(ap))
    if (pErr > parityConjRelErr) parityConjRelErr = pErr
    lorRows.push({
      lambda: lam,
      ampPlusRe: ap.re,
      ampPlusIm: ap.im,
      ampPlusAbs: cAbs(ap),
      ampPlusArg: cArg(ap),
      ampMinusAbs: cAbs(am),
      ampFullRe: af.re,
      ampFullAbs: cAbs(af),
      lambda12ScaledPlusAbs: cAbs(ap) * l12,
      lambda12ScaledFullRe: af.re * l12,
    })
  }

  const xsLn = lorRows.map((r) => Math.log(r.lambda))
  const ysLn = lorRows.map((r) => Math.log(r.ampPlusAbs))
  const powerLawSlope24d = olsFit(xsLn, ysLn).slope
  const slopeRelErrFromNeg12 = Math.abs(powerLawSlope24d - -12) / 12

  // 4-point OLS linear regression across ALL 4 unwrapped phases
  const exactGammaRegge = gamma * bLor.exactReggeAction
  const nR = lorRows.length
  const uArgs: number[] = [lorRows[0]!.ampPlusArg]
  for (let i = 1; i < nR; i++) {
    let dArg = lorRows[i]!.ampPlusArg - uArgs[i - 1]!
    while (dArg > PI) dArg -= 2 * PI
    while (dArg <= -PI) dArg += 2 * PI
    uArgs.push(uArgs[i - 1]! + dArg)
  }
  const lamsArr = lorRows.map((r) => r.lambda)
  const freqExtracted = olsFit(lamsArr, uArgs).slope
  const freqRelErr = Math.abs(freqExtracted - exactGammaRegge) / Math.abs(exactGammaRegge)

  // Two-orientation cosine Regge oscillation check across ALL 4 lambda rungs
  let sumEnv = 0
  let sumLam = 0
  let sumArg = 0
  for (let i = 0; i < nR; i++) {
    sumEnv += lorRows[i]!.lambda12ScaledPlusAbs
    sumLam += lamsArr[i]!
    sumArg += uArgs[i]!
  }
  const c0Env = sumEnv / nR
  const phi0Fit = sumArg / nR - exactGammaRegge * (sumLam / nR)
  let cosErrNum = 0
  let cosErrDen = 0
  for (let i = 0; i < nR; i++) {
    const r = lorRows[i]!
    const pred = 2 * c0Env * Math.cos(exactGammaRegge * r.lambda + phi0Fit)
    const diff = r.lambda12ScaledFullRe - pred
    cosErrNum += diff * diff
    cosErrDen += (2 * c0Env) * (2 * c0Env)
  }
  const twoOrientationCosineRelErr = Math.sqrt(cosErrNum / cosErrDen)

  const bNc = buildSimplexFromAreas(5.5, 2.0, 1.15)
  const rNc = findCriticalRapidity(bNc, gamma)
  const gsNc = makeBoostedGs(bNc, rNc)
  const sNc = sl2cActionRealSaddle(bNc, gsNc, gamma)
  const tblNc = buildFeynmanCp1TableEx(bNc, gsNc, gamma, nGlPanel, true)
  const thimbleNc = build24dLefschetzThimble(bNc, tblNc, gsNc, gamma, 14.0)
  const { amps: ampsNc } = integrate24dThimbleMis(
    bNc,
    tblNc,
    gsNc,
    thimbleNc,
    gamma,
    lambdas,
    gaussPts,
    expPts,
    sigmaStrata,
    alphaExp,
    1.0,
    0.015,
    false,
  )
  const ncRows: Full24DLambdaRow[] = []
  for (let i = 0; i < lambdas.length; i++) {
    const lam = lambdas[i]!
    const ap = ampsNc[i]!
    const l12 = lam ** 12
    ncRows.push({
      lambda: lam,
      ampPlusRe: ap.re,
      ampPlusIm: ap.im,
      ampPlusAbs: cAbs(ap),
      ampPlusArg: cArg(ap),
      ampMinusAbs: cAbs(ap),
      ampFullRe: 2 * ap.re,
      ampFullAbs: Math.abs(2 * ap.re),
      lambda12ScaledPlusAbs: cAbs(ap) * l12,
      lambda12ScaledFullRe: 2 * ap.re * l12,
    })
  }
  const nonClosureLambda12DecayFactor =
    ncRows[0]!.lambda12ScaledPlusAbs / Math.max(1e-300, ncRows[nR - 1]!.lambda12ScaledPlusAbs)

  // 2-Simplex Shared-Tetrahedron Lorentzian Coherent-State Dihedral Composition (Delta_4^(1) U_tau Delta_4^(2))
  const lamGlue = 120.0
  const areaSide1 = 60.0 / lamGlue
  const areaSide2 = 58.0 / lamGlue
  const aBaseCenter = 160.0 / lamGlue
  const b1Ref = buildSimplexFromAreas(aBaseCenter, areaSide1, 0.0)
  const b2Ref = buildSimplexFromAreas(aBaseCenter, areaSide2, 0.0)
  const exactTheta1 = b1Ref.exactBoostRapidity
  const exactTheta2 = b2Ref.exactBoostRapidity
  const exactGluedSum = exactTheta1 + exactTheta2
  const exactCrossDiff = Math.abs(exactTheta2 - exactTheta1)

  const daChk = 1e-5
  const b1P = buildSimplexFromAreas(aBaseCenter + daChk, areaSide1, 0.0)
  const b1M = buildSimplexFromAreas(aBaseCenter - daChk, areaSide1, 0.0)
  const dsDa = (b1P.exactReggeAction - b1M.exactReggeAction) / (2 * daChk)
  const schlafliIdentityErr = Math.abs(dsDa - -4 * exactTheta1)

  const nGluePts = 7
  const daStep = 1.0 / lamGlue
  const alphaGlue = 45.0
  const { gaussPts: glueGPts, expPts: glueEPts } = buildQmc24dGaussExpPoints(
    isSmoke ? 127 : 257,
    alphaGlue,
  )
  const glueStrata = [1 / Math.sqrt(lamGlue)]
  const glueJ: number[] = []
  const glueProdPp: C64[] = []
  const glueProdFull: C64[] = []
  const glueW: number[] = []
  const centerIdx = nGluePts >> 1
  for (let gi = 0; gi < nGluePts; gi++) {
    const offset = gi - centerIdx
    const aBase = aBaseCenter + offset * daStep
    const jBulk = lamGlue * aBase
    const s1 = buildSimplexFromAreas(aBase, areaSide1, 0.0)
    const s2 = buildSimplexFromAreas(aBase, areaSide2, 0.0)
    const r1 = findCriticalRapidity(s1, gamma)
    const r2 = findCriticalRapidity(s2, gamma)
    const g1p = makeBoostedGs(s1, r1)
    const g2p = makeBoostedGs(s2, r2)
    const g1m = makeBoostedGs(s1, -r1)
    const g2m = makeBoostedGs(s2, -r2)
    const gr1p = buildFeynmanCp1TableEx(s1, g1p, gamma, nGlPanel, true)
    const gr2p = buildFeynmanCp1TableEx(s2, g2p, gamma, nGlPanel, true)
    const gr1m = buildFeynmanCp1TableEx(s1, g1m, gamma, nGlPanel, true)
    const gr2m = buildFeynmanCp1TableEx(s2, g2m, gamma, nGlPanel, true)
    const th1p = build24dLefschetzThimble(s1, gr1p, g1p, gamma, lamGlue)
    const th2p = build24dLefschetzThimble(s2, gr2p, g2p, gamma, lamGlue)
    const th1m = build24dLefschetzThimble(s1, gr1m, g1m, gamma, lamGlue)
    const th2m = build24dLefschetzThimble(s2, gr2m, g2m, gamma, lamGlue)
    const a1p = integrate24dThimbleMis(
      s1, gr1p, g1p, th1p, gamma, [lamGlue], glueGPts, glueEPts, glueStrata, alphaGlue, 1.0, 0.02, false,
    ).amps[0]!
    const a2p = integrate24dThimbleMis(
      s2, gr2p, g2p, th2p, gamma, [lamGlue], glueGPts, glueEPts, glueStrata, alphaGlue, 1.0, 0.02, false,
    ).amps[0]!
    const a1m = integrate24dThimbleMis(
      s1, gr1m, g1m, th1m, gamma, [lamGlue], glueGPts, glueEPts, glueStrata, alphaGlue, 1.0, -0.02, false,
    ).amps[0]!
    const a2m = integrate24dThimbleMis(
      s2, gr2m, g2m, th2m, gamma, [lamGlue], glueGPts, glueEPts, glueStrata, alphaGlue, 1.0, -0.02, false,
    ).amps[0]!
    const wG = (2 * jBulk + 1) * Math.exp(-0.5 * (offset / 1.8) ** 2)
    glueJ.push(jBulk)
    glueProdPp.push(cMul(a1p, a2p))
    glueProdFull.push(cMul(cAdd(a1p, a1m), cAdd(a2p, a2m)))
    glueW.push(wG)
  }

  const evalZPp = (thetaExt: number): number => {
    let zr = 0
    let zi = 0
    for (let gi = 0; gi < nGluePts; gi++) {
      const ph = cCis(4 * gamma * glueJ[gi]! * thetaExt)
      const p = glueProdPp[gi]!
      const w = glueW[gi]!
      zr += (p.re * ph.re - p.im * ph.im) * w
      zi += (p.re * ph.im + p.im * ph.re) * w
    }
    return Math.hypot(zr, zi)
  }
  const evalZFull = (thetaExt: number): number => {
    let zr = 0
    let zi = 0
    for (let gi = 0; gi < nGluePts; gi++) {
      const ph = cCis(4 * gamma * glueJ[gi]! * thetaExt)
      const p = glueProdFull[gi]!
      const w = glueW[gi]!
      zr += (p.re * ph.re - p.im * ph.im) * w
      zi += (p.re * ph.im + p.im * ph.re) * w
    }
    return Math.hypot(zr, zi)
  }

  let bestTh = 0.8
  let bestZ = -1
  const nScan = 220
  for (let si = 0; si <= nScan; si++) {
    const th = 0.8 + (2.2 * si) / nScan
    const zv = evalZPp(th)
    if (zv > bestZ) {
      bestZ = zv
      bestTh = th
    }
  }
  let gLo = Math.max(0.8, bestTh - 0.03)
  let gHi = Math.min(3.0, bestTh + 0.03)
  const phiG = 0.5 * (Math.sqrt(5) - 1)
  for (let iter = 0; iter < 36; iter++) {
    const m1 = gHi - phiG * (gHi - gLo)
    const m2 = gLo + phiG * (gHi - gLo)
    if (evalZPp(m1) < evalZPp(m2)) gLo = m1
    else gHi = m2
  }
  const extractedPeakThetaExt = 0.5 * (gLo + gHi)
  const peakThetaRelErr = Math.abs(extractedPeakThetaExt - exactGluedSum) / exactGluedSum
  const ampMatchedZeroMismatch = evalZPp(exactGluedSum)
  const ampDetuned035 = evalZPp(exactGluedSum - 0.35)
  const ampDetuned060 = evalZPp(exactGluedSum - 0.6)
  const matchedToDetunedRatio = ampMatchedZeroMismatch / Math.max(1e-300, ampDetuned060)
  const ampFullBranchAtSum = evalZFull(exactGluedSum)
  const ampFullBranchAtDiff = evalZFull(exactCrossDiff)
  const ampFullBranchAtDetuned = evalZFull(exactGluedSum - 0.6)
  const fullBranchSumToDetunedRatio = ampFullBranchAtSum / Math.max(1e-300, ampFullBranchAtDetuned)

  return {
    gamma,
    nQmcSamples,
    exactGammaRegge,
    saddleRapidity: rStar,
    exactRapidityErr,
    hessianDetAbs: thimblePlus.hessianDetAbs,
    thimbleAvgPhase: avgPhase,
    meanAbsJacobianDet: meanJac,
    cauchyContourRelDiff,
    powerLawSlope24d,
    slopeRelErrFromNeg12,
    freqExtracted,
    freqRelErr,
    twoOrientationCosineRelErr,
    parityConjRelErr,
    lorentzianRows: lorRows,
    nonClosureDefect: bNc.closureDefect,
    nonClosureReAction: sNc.re,
    nonClosureLambda12DecayFactor,
    nonClosureRows: ncRows,
    twoSimplexGluing: {
      gamma,
      areaSide1,
      areaSide2,
      jBulkCenter: lamGlue * aBaseCenter,
      exactTheta1,
      exactTheta2,
      exactGluedDihedralSum: exactGluedSum,
      exactCrossOrientationDiff: exactCrossDiff,
      schlafliIdentityErr,
      extractedPeakThetaExt,
      peakThetaRelErr,
      ampMatchedZeroMismatch,
      ampDetuned035,
      ampDetuned060,
      matchedToDetunedRatio,
      ampFullBranchAtSum,
      ampFullBranchAtDiff,
      ampFullBranchAtDetuned,
      fullBranchSumToDetunedRatio,
    },
  }
}

// =================================================================================================
// PART 2: ASYMPTOTIC SCRI^+ ZENGINOGLU HYPERBOLOIDAL CONFORMAL COMPACTIFICATION (Omega(S) = 0)
// =================================================================================================

export interface HyperboloidalRadialRun {
  readonly nRho: number
  readonly order: number
  readonly cInAtScri: number
  readonly cOutAtScri: number
  readonly omegaAtScri: number
  readonly mBondiInitial: number
  readonly mBondiFinal: number
  readonly deltaMBondi: number
  readonly eRadScri: number
  readonly energyConservationRelErr: number
  readonly maxFluxLawRelErr: number
  readonly strictlyMonotoneDecay: boolean
  readonly backReflectionEnergyRatio: number
  readonly peakBondiNews: number
  readonly newsL2Norm: number
}

export interface Scri3dIsotropyRung {
  readonly lGrid: number
  readonly d4NewsL2Axis: number
  readonly d4NewsL2Diag: number
  readonly z3NewsL2Axis: number
  readonly z3NewsL2Diag: number
  readonly d4Anisotropy: number
  readonly z3Anisotropy: number
  readonly d4OverZ3Gain: number
}

export interface Part2HyperboloidalScriReport {
  readonly sScri: number
  readonly tEnd: number
  readonly d4Order4N80: HyperboloidalRadialRun
  readonly d4Order4N160: HyperboloidalRadialRun
  readonly d4Order4N320: HyperboloidalRadialRun
  readonly d4Sbp42N320: HyperboloidalRadialRun
  readonly z3Order2N80: HyperboloidalRadialRun
  readonly z3Order2N160: HyperboloidalRadialRun
  readonly z3Order2N320: HyperboloidalRadialRun
  readonly d4ConvergenceOrder: number
  readonly z3ConvergenceOrder: number
  readonly dirichletBoxReflectionRatio: number
  readonly sommerfeldBoxReflectionRatio: number
  readonly lebedev26Y20AxisNormErr: number
  readonly lebedev26Y20DiagNormErr: number
  readonly lebedev26OhL0NullErr: number
  readonly scri3dRungs: readonly [Scri3dIsotropyRung, Scri3dIsotropyRung, Scri3dIsotropyRung]
  readonly l3dCoarse: number
  readonly l3dFine: number
  readonly d43dScriAnisotropyCoarse: number
  readonly z33dScriAnisotropyCoarse: number
  readonly d4OverZ3IsotropyGainCoarse: number
  readonly d43dScriAnisotropy: number
  readonly z33dScriAnisotropy: number
  readonly d4OverZ3IsotropyGain: number
  readonly ohSymmetryL0QuadrupoleNull: number
}

function applySbpD1(u: Float64Array, h: number, order: number, out: Float64Array): void {
  const n = u.length - 1
  const invH = 1 / h
  if (order === 2) {
    out[0] = (u[1]! - u[0]!) * invH
    for (let i = 1; i < n; i++) out[i] = 0.5 * (u[i + 1]! - u[i - 1]!) * invH
    out[n] = (u[n]! - u[n - 1]!) * invH
    return
  }
  out[0] = (-24 * u[0]! + 29.5 * u[1]! - 4 * u[2]! - 1.5 * u[3]!) * (invH / 17)
  out[1] = (-29.5 * u[0]! + 29.5 * u[2]!) * (invH / 59)
  out[2] = (4 * u[0]! - 29.5 * u[1]! + 29.5 * u[3]! - 4 * u[4]!) * (invH / 43)
  out[3] = (1.5 * u[0]! - 29.5 * u[2]! + 32 * u[4]! - 4 * u[5]!) * (invH / 49)
  const c12 = invH / 12
  for (let i = 4; i <= n - 4; i++) {
    out[i] = (u[i - 2]! - 8 * u[i - 1]! + 8 * u[i + 1]! - u[i + 2]!) * c12
  }
  out[n - 3] = (-1.5 * u[n]! + 29.5 * u[n - 2]! - 32 * u[n - 4]! + 4 * u[n - 5]!) * (invH / 49)
  out[n - 2] = (-4 * u[n]! + 29.5 * u[n - 1]! - 29.5 * u[n - 3]! + 4 * u[n - 4]!) * (invH / 43)
  out[n - 1] = (29.5 * u[n]! - 29.5 * u[n - 2]!) * (invH / 59)
  out[n] = (24 * u[n]! - 29.5 * u[n - 1]! + 4 * u[n - 2]! + 1.5 * u[n - 3]!) * (invH / 17)
}

function sbpNormWeights(n: number, h: number, order: number): Float64Array {
  const w = new Float64Array(n + 1)
  w.fill(h)
  if (order === 2) {
    w[0] = 0.5 * h
    w[n] = 0.5 * h
  } else {
    w[0] = (h * 17) / 48
    w[1] = (h * 59) / 48
    w[2] = (h * 43) / 48
    w[3] = (h * 49) / 48
    w[n - 3] = (h * 49) / 48
    w[n - 2] = (h * 43) / 48
    w[n - 1] = (h * 59) / 48
    w[n] = (h * 17) / 48
  }
  return w
}

function applyFd4D1(u: Float64Array, h: number, isEven: boolean, out: Float64Array): void {
  const n = u.length - 1
  const c12 = 1 / (12 * h)
  const p = isEven ? 1 : -1
  out[0] = (p * u[2]! - 8 * p * u[1]! + 8 * u[1]! - u[2]!) * c12
  out[1] = (p * u[1]! - 8 * u[0]! + 8 * u[2]! - u[3]!) * c12
  for (let i = 2; i <= n - 2; i++) {
    out[i] = (u[i - 2]! - 8 * u[i - 1]! + 8 * u[i + 1]! - u[i + 2]!) * c12
  }
  out[n - 1] = (3 * u[n]! + 10 * u[n - 1]! - 18 * u[n - 2]! + 6 * u[n - 3]! - u[n - 4]!) * c12
  out[n] = (25 * u[n]! - 48 * u[n - 1]! + 36 * u[n - 2]! - 16 * u[n - 3]! + 3 * u[n - 4]!) * c12
}

export function runHyperboloidalRadial(
  nRho: number,
  sScri: number,
  tEnd: number,
  order: number,
  ell: number,
  useFd4Conv: boolean,
  opts?: { readonly fluxSignOverride?: number },
): { run: HyperboloidalRadialRun; newsSamples: Float64Array } {
  const h = sScri / nRho
  const m0Bg = 1.0
  const fluxSign = opts?.fluxSignOverride ?? 1.0
  let wH: Float64Array
  if (useFd4Conv) {
    wH = new Float64Array(nRho + 1)
    wH[0] = h / 3
    wH[nRho] = h / 3
    for (let i = 1; i < nRho; i++) wH[i] = i % 2 === 1 ? (4 * h) / 3 : (2 * h) / 3
  } else {
    wH = sbpNormWeights(nRho, h, order)
  }
  const ellFac = ell * (ell + 1)

  const rho = new Float64Array(nRho + 1)
  const x = new Float64Array(nRho + 1)
  const omega = new Float64Array(nRho + 1)
  const aCoeff = new Float64Array(nRho + 1)
  const bCoeff = new Float64Array(nRho + 1)
  const invMCoeff = new Float64Array(nRho + 1)
  const potCoeff = new Float64Array(nRho + 1)
  for (let i = 0; i <= nRho; i++) {
    const r = i * h
    const xi = r / sScri
    const om = 1 - xi * xi
    const op = 1 + xi * xi
    rho[i] = r
    x[i] = xi
    omega[i] = om
    aCoeff[i] = (2 * xi) / op
    bCoeff[i] = (om * om) / op
    invMCoeff[i] = op
    potCoeff[i] = i === 0 ? 0 : (op * ellFac) / (r * r)
  }
  const cInScri = -((1 - x[nRho]!) ** 2)
  const cOutScri = (1 + x[nRho]!) ** 2
  const omegaScri = omega[nRho]!

  const psi = new Float64Array(nRho + 1)
  const pi = new Float64Array(nRho + 1)
  const rho0 = 1.25
  const wP = 0.28
  for (let i = 1; i < nRho; i++) {
    const r = rho[i]!
    const u = (r - rho0) / wP
    if (u * u < 45) {
      const env = Math.exp(-u * u)
      const rRat = r / rho0
      psi[i] = 0.15 * rRat * rRat * rRat * env
      const dval = 0.15 * env * ((3 * rRat * rRat) / rho0 - ((2 * u) / wP) * rRat * rRat * rRat)
      pi[i] = -((1 + x[i]!) ** 2) * dval
    }
  }

  const d1Psi = new Float64Array(nRho + 1)
  const d1Pi = new Float64Array(nRho + 1)
  const aPi = new Float64Array(nRho + 1)
  const d1Api = new Float64Array(nRho + 1)
  const bDpsi = new Float64Array(nRho + 1)
  const d1Bdpsi = new Float64Array(nRho + 1)
  const d1Mass = new Float64Array(nRho + 1)

  const applyD = (src: Float64Array, isEven: boolean, dst: Float64Array): void => {
    if (useFd4Conv) applyFd4D1(src, h, isEven, dst)
    else applySbpD1(src, h, order, dst)
  }

  const computeBondiMass = (ps: Float64Array, pp: Float64Array): number => {
    applyD(ps, false, d1Mass)
    let eInt = 0
    for (let i = 1; i <= nRho; i++) {
      const eKin = (0.5 * pp[i]! * pp[i]!) / invMCoeff[i]!
      const eGrad = 0.5 * bCoeff[i]! * d1Mass[i]! * d1Mass[i]!
      const ePot = 0.5 * potCoeff[i]! * ps[i]! * ps[i]!
      eInt += wH[i]! * (eKin + eGrad + ePot)
    }
    return m0Bg + eInt / (4 * PI)
  }

  const rhs = (ps: Float64Array, pp: Float64Array, outPsi: Float64Array, outPi: Float64Array): void => {
    applyD(ps, false, d1Psi)
    applyD(pp, false, d1Pi)
    for (let i = 0; i <= nRho; i++) {
      aPi[i] = aCoeff[i]! * pp[i]!
      bDpsi[i] = bCoeff[i]! * d1Psi[i]!
    }
    applyD(aPi, true, d1Api)
    applyD(bDpsi, true, d1Bdpsi)
    outPsi[0] = 0
    outPi[0] = 0
    for (let i = 1; i <= nRho; i++) {
      outPsi[i] = pp[i]!
      const rhsDiv = -aCoeff[i]! * d1Pi[i]! - d1Api[i]! + d1Bdpsi[i]! - potCoeff[i]! * ps[i]!
      outPi[i] = invMCoeff[i]! * rhsDiv
    }
  }

  const nOutTimes = 64
  const dtOut = tEnd / nOutTimes
  const stepsPerSample = Math.ceil(dtOut / (0.08 * h))
  const nSteps = stepsPerSample * nOutTimes
  const dt = tEnd / nSteps

  const mInit = computeBondiMass(psi, pi)
  const eInit = mInit - m0Bg
  let mPrev = mInit
  let eRad = 0
  let peakNews = 0
  let maxFluxErr = 0
  let maxFluxSeen = 0
  let strictlyMonotone = true

  const newsSamples = new Float64Array(nOutTimes + 1)
  newsSamples[0] = pi[nRho]!
  let sampleIdx = 1

  const k1p = new Float64Array(nRho + 1)
  const k1q = new Float64Array(nRho + 1)
  const k2p = new Float64Array(nRho + 1)
  const k2q = new Float64Array(nRho + 1)
  const k3p = new Float64Array(nRho + 1)
  const k3q = new Float64Array(nRho + 1)
  const k4p = new Float64Array(nRho + 1)
  const k4q = new Float64Array(nRho + 1)
  const tmpP = new Float64Array(nRho + 1)
  const tmpQ = new Float64Array(nRho + 1)

  let fluxPrev = (fluxSign * pi[nRho]! * pi[nRho]!) / (4 * PI)
  for (let step = 0; step < nSteps; step++) {
    rhs(psi, pi, k1p, k1q)
    for (let i = 0; i <= nRho; i++) {
      tmpP[i] = psi[i]! + 0.5 * dt * k1p[i]!
      tmpQ[i] = pi[i]! + 0.5 * dt * k1q[i]!
    }
    rhs(tmpP, tmpQ, k2p, k2q)
    for (let i = 0; i <= nRho; i++) {
      tmpP[i] = psi[i]! + 0.5 * dt * k2p[i]!
      tmpQ[i] = pi[i]! + 0.5 * dt * k2q[i]!
    }
    rhs(tmpP, tmpQ, k3p, k3q)
    for (let i = 0; i <= nRho; i++) {
      tmpP[i] = psi[i]! + dt * k3p[i]!
      tmpQ[i] = pi[i]! + dt * k3q[i]!
    }
    rhs(tmpP, tmpQ, k4p, k4q)

    const n1 = pi[nRho]!
    const n2 = pi[nRho]! + 0.5 * dt * k1q[nRho]!
    const n3 = pi[nRho]! + 0.5 * dt * k2q[nRho]!
    const n4 = pi[nRho]! + dt * k3q[nRho]!
    eRad += (fluxSign * (dt / 6) * (n1 * n1 + 2 * n2 * n2 + 2 * n3 * n3 + n4 * n4)) / (4 * PI)

    for (let i = 0; i <= nRho; i++) {
      psi[i] = psi[i]! + (dt / 6) * (k1p[i]! + 2 * k2p[i]! + 2 * k3p[i]! + k4p[i]!)
      pi[i] = pi[i]! + (dt / 6) * (k1q[i]! + 2 * k2q[i]! + 2 * k3q[i]! + k4q[i]!)
    }
    psi[0] = 0
    pi[0] = 0

    const nNow = pi[nRho]!
    if (Math.abs(nNow) > peakNews) peakNews = Math.abs(nNow)
    const fluxNow = (fluxSign * nNow * nNow) / (4 * PI)
    if (Math.abs(fluxNow) > maxFluxSeen) maxFluxSeen = Math.abs(fluxNow)
    const mNow = computeBondiMass(psi, pi)
    if (mNow > mPrev + 1e-14) strictlyMonotone = false
    const dmDt = (mNow - mPrev) / dt
    const fluxErr = Math.abs(dmDt + 0.5 * (fluxPrev + fluxNow))
    if (fluxErr > maxFluxErr) maxFluxErr = fluxErr
    mPrev = mNow
    fluxPrev = fluxNow
    if ((step + 1) % stepsPerSample === 0) {
      newsSamples[sampleIdx++] = pi[nRho]!
    }
  }

  const mFinal = computeBondiMass(psi, pi)
  const deltaM = mFinal - mInit
  const energyConsErr = Math.abs(deltaM + eRad) / Math.max(1e-30, Math.abs(eRad))
  const maxFluxRelErr = maxFluxErr / Math.max(1e-30, maxFluxSeen)
  const backReflectionRatio = Math.max(0, mFinal - m0Bg) / Math.max(1e-30, eInit)
  const newsL2 = Math.sqrt(Math.max(0, eRad * 4 * PI))

  return {
    run: {
      nRho,
      order,
      cInAtScri: cInScri === 0 ? 0 : cInScri,
      cOutAtScri: cOutScri,
      omegaAtScri: omegaScri,
      mBondiInitial: mInit,
      mBondiFinal: mFinal,
      deltaMBondi: deltaM,
      eRadScri: eRad,
      energyConservationRelErr: energyConsErr,
      maxFluxLawRelErr: maxFluxRelErr,
      strictlyMonotoneDecay: strictlyMonotone,
      backReflectionEnergyRatio: backReflectionRatio,
      peakBondiNews: peakNews,
      newsL2Norm: newsL2,
    },
    newsSamples,
  }
}

export function runTruncatedBoxControl(
  nR: number,
  rBox: number,
  tEnd: number,
  sommerfeld: boolean,
): number {
  const h = rBox / nR
  const psi = new Float64Array(nR + 1)
  const pi = new Float64Array(nR + 1)
  const r0 = 1.25
  const wp = 0.28
  for (let i = 1; i < nR; i++) {
    const r = i * h
    const u = (r - r0) / wp
    if (u * u < 45) {
      const env = Math.exp(-u * u)
      const rr = r / r0
      psi[i] = 0.15 * rr * rr * rr * env
      pi[i] = -0.15 * env * ((3 * rr * rr) / r0 - ((2 * u) / wp) * rr * rr * rr)
    }
  }
  const energyBox = (ps: Float64Array, pp: Float64Array): number => {
    let e = 0
    for (let i = 1; i < nR; i++) {
      const r = i * h
      const dr = (ps[i + 1]! - ps[i - 1]!) / (2 * h)
      e += h * (0.5 * pp[i]! * pp[i]! + 0.5 * dr * dr + (3 / (r * r)) * ps[i]! * ps[i]!)
    }
    return e
  }
  const eInit = energyBox(psi, pi)
  const nSteps = Math.ceil(tEnd / (0.2 * h))
  const dt = tEnd / nSteps
  const rhs = (ps: Float64Array, pp: Float64Array, op: Float64Array, oq: Float64Array): void => {
    op[0] = 0
    oq[0] = 0
    for (let i = 1; i < nR; i++) {
      const r = i * h
      const d2 = (ps[i + 1]! - 2 * ps[i]! + ps[i - 1]!) / (h * h)
      op[i] = pp[i]!
      oq[i] = d2 - (6 / (r * r)) * ps[i]!
    }
    if (sommerfeld) {
      op[nR] = -(3 * ps[nR]! - 4 * ps[nR - 1]! + ps[nR - 2]!) / (2 * h)
      oq[nR] = -(3 * pp[nR]! - 4 * pp[nR - 1]! + pp[nR - 2]!) / (2 * h)
    } else {
      op[nR] = 0
      oq[nR] = 0
    }
  }
  const k1p = new Float64Array(nR + 1)
  const k1q = new Float64Array(nR + 1)
  const k2p = new Float64Array(nR + 1)
  const k2q = new Float64Array(nR + 1)
  const k3p = new Float64Array(nR + 1)
  const k3q = new Float64Array(nR + 1)
  const k4p = new Float64Array(nR + 1)
  const k4q = new Float64Array(nR + 1)
  const tp = new Float64Array(nR + 1)
  const tq = new Float64Array(nR + 1)
  for (let step = 0; step < nSteps; step++) {
    rhs(psi, pi, k1p, k1q)
    for (let i = 0; i <= nR; i++) {
      tp[i] = psi[i]! + 0.5 * dt * k1p[i]!
      tq[i] = pi[i]! + 0.5 * dt * k1q[i]!
    }
    rhs(tp, tq, k2p, k2q)
    for (let i = 0; i <= nR; i++) {
      tp[i] = psi[i]! + 0.5 * dt * k2p[i]!
      tq[i] = pi[i]! + 0.5 * dt * k2q[i]!
    }
    rhs(tp, tq, k3p, k3q)
    for (let i = 0; i <= nR; i++) {
      tp[i] = psi[i]! + dt * k3p[i]!
      tq[i] = pi[i]! + dt * k3q[i]!
    }
    rhs(tp, tq, k4p, k4q)
    for (let i = 0; i <= nR; i++) {
      psi[i] = psi[i]! + (dt / 6) * (k1p[i]! + 2 * k2p[i]! + 2 * k3p[i]! + k4p[i]!)
      pi[i] = pi[i]! + (dt / 6) * (k1q[i]! + 2 * k2q[i]! + 2 * k3q[i]! + k4q[i]!)
    }
    psi[0] = 0
    pi[0] = 0
    if (!sommerfeld) {
      psi[nR] = 0
      pi[nR] = 0
    }
  }
  return energyBox(psi, pi) / Math.max(1e-30, eInit)
}

export interface Lebedev26Node {
  readonly n0: number
  readonly n1: number
  readonly n2: number
  readonly wt: number
}

export function buildLebedev26(): Lebedev26Node[] {
  const w6 = (4 * PI) / 21
  const w12 = (16 * PI) / 105
  const w8 = (9 * PI) / 70
  const invS2 = 1 / Math.SQRT2
  const invS3 = 1 / Math.sqrt(3)
  const pts: Lebedev26Node[] = []
  for (const s of [-1, 1]) {
    pts.push({ n0: s, n1: 0, n2: 0, wt: w6 })
    pts.push({ n0: 0, n1: s, n2: 0, wt: w6 })
    pts.push({ n0: 0, n1: 0, n2: s, wt: w6 })
  }
  for (const s1 of [-1, 1]) {
    for (const s2 of [-1, 1]) {
      pts.push({ n0: s1 * invS2, n1: s2 * invS2, n2: 0, wt: w12 })
      pts.push({ n0: s1 * invS2, n1: 0, n2: s2 * invS2, wt: w12 })
      pts.push({ n0: 0, n1: s1 * invS2, n2: s2 * invS2, wt: w12 })
    }
  }
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        pts.push({ n0: sx * invS3, n1: sy * invS3, n2: sz * invS3, wt: w8 })
      }
    }
  }
  return pts
}

export function verifyLebedev26Quadrature(): {
  readonly areaErr: number
  readonly y20AxisNormErr: number
  readonly y20DiagNormErr: number
  readonly ohL0NullErr: number
} {
  const pts = buildLebedev26()
  let area = 0
  for (const q of pts) area += q.wt
  const y20Norm = Math.sqrt(5 / (16 * PI))
  const evalAxis = (ax: readonly [number, number, number]): { normErr: number; nullErr: number } => {
    const an = Math.sqrt(ax[0] ** 2 + ax[1] ** 2 + ax[2] ** 2)
    const a0 = ax[0] / an
    const a1 = ax[1] / an
    const a2 = ax[2] / an
    let sSq = 0
    let sLin = 0
    for (const q of pts) {
      const ca = q.n0 * a0 + q.n1 * a1 + q.n2 * a2
      const y20 = y20Norm * (3 * ca * ca - 1)
      sSq += q.wt * y20 * y20
      sLin += q.wt * y20
    }
    return { normErr: Math.abs(sSq - 1), nullErr: Math.abs(sLin) }
  }
  const axRes = evalAxis([0, 0, 1])
  const dgRes = evalAxis([1, 1, 1])
  return {
    areaErr: Math.abs(area - 4 * PI),
    y20AxisNormErr: axRes.normErr,
    y20DiagNormErr: dgRes.normErr,
    ohL0NullErr: Math.max(axRes.nullErr, dgRes.nullErr),
  }
}

export function run3dHyperboloidalIsotropy(
  lGrid: number,
  isD4: boolean,
  axisDir: readonly [number, number, number],
  isL0OhNull: boolean,
): { readonly series: Float64Array; readonly dt: number; readonly newsL2: number } {
  const sScri = 2.0
  const rBox = 3.1
  const rPulse = 2.1
  const tEnd3d = 2.1
  const cfl = 0.038
  const chiStart = 1.15
  const h = (2 * rBox) / (lGrid - 1)
  const l2 = lGrid * lGrid
  const n3 = l2 * lGrid
  const coords = new Float64Array(lGrid)
  for (let i = 0; i < lGrid; i++) coords[i] = -rBox + i * h

  const phi = new Float64Array(n3)
  const pi = new Float64Array(n3)
  const an = Math.sqrt(axisDir[0] ** 2 + axisDir[1] ** 2 + axisDir[2] ** 2)
  const ax0 = axisDir[0] / an
  const ax1 = axisDir[1] / an
  const ax2 = axisDir[2] / an
  const invRp2 = 1 / (rPulse * rPulse)

  for (let i = 0; i < lGrid; i++) {
    const y0 = coords[i]!
    for (let j = 0; j < lGrid; j++) {
      const y1 = coords[j]!
      const base = i * l2 + j * lGrid
      for (let k = 0; k < lGrid; k++) {
        const y2 = coords[k]!
        const r2 = y0 * y0 + y1 * y1 + y2 * y2
        const u = r2 * invRp2
        let env = 0
        if (u < 1) {
          const q = 1 - u
          env = q * q * q * q * q
        }
        const ang = isL0OhNull ? 1 : 0.5 * (3 * (y0 * ax0 + y1 * ax1 + y2 * ax2) ** 2 - r2)
        phi[base + k] = 0.5 * ang * env
      }
    }
  }

  const invH = 1 / h
  const invH2 = invH * invH
  const invS = 1 / sScri
  const invS2 = invS * invS
  const c12 = invH / 12
  const c2 = 0.5 * invH
  const c12h2 = invH2 / 12
  const c144h2 = invH2 / 144
  const c4h2 = 0.25 * invH2

  const d4Lap18 = (f: Float64Array, id: number, s: number): number => {
    const fc = f[id]!
    const sx = s * l2
    const sy = s * lGrid
    const sz = s
    const s1 = f[id + sx]! + f[id - sx]! + f[id + sy]! + f[id - sy]! + f[id + sz]! + f[id - sz]! - 6 * fc
    const s2 =
      f[id + sx + sy]! +
      f[id + sx - sy]! +
      f[id - sx + sy]! +
      f[id - sx - sy]! +
      f[id + sx + sz]! +
      f[id + sx - sz]! +
      f[id - sx + sz]! +
      f[id - sx - sz]! +
      f[id + sy + sz]! +
      f[id + sy - sz]! +
      f[id - sy + sz]! +
      f[id - sy - sz]! -
      12 * fc
    return (2 * s1 + s2) / (6 * s * s * h * h)
  }

  const upwindD1 = (
    arr: Float64Array,
    i: number,
    j: number,
    k: number,
    axis: 0 | 1 | 2,
    coordVal: number,
  ): number => {
    const id = i * l2 + j * lGrid + k
    const stride = axis === 0 ? l2 : axis === 1 ? lGrid : 1
    const ix = axis === 0 ? i : axis === 1 ? j : k
    if (coordVal >= 0) {
      if (ix >= 2) return (3 * arr[id]! - 4 * arr[id - stride]! + arr[id - 2 * stride]!) * (0.5 * invH)
      if (ix >= 1) return (arr[id]! - arr[id - stride]!) * invH
      return 0
    }
    if (ix + 2 < lGrid) return (-3 * arr[id]! + 4 * arr[id + stride]! - arr[id + 2 * stride]!) * (0.5 * invH)
    if (ix + 1 < lGrid) return (arr[id + stride]! - arr[id]!) * invH
    return 0
  }

  const rhs = (f: Float64Array, p: Float64Array, of: Float64Array, op: Float64Array): void => {
    for (let i = 0; i < lGrid; i++) {
      const y0 = coords[i]!
      const edgeI = i < 2 || i >= lGrid - 2
      for (let j = 0; j < lGrid; j++) {
        const y1 = coords[j]!
        const edgeIJ = edgeI || j < 2 || j >= lGrid - 2
        const base = i * l2 + j * lGrid
        for (let k = 0; k < lGrid; k++) {
          const id = base + k
          const y2 = coords[k]!
          const rho2 = y0 * y0 + y1 * y1 + y2 * y2
          const r = Math.sqrt(rho2)
          const xRaw = r * invS
          if (edgeIJ || k < 2 || k >= lGrid - 2) {
            const xC = Math.min(xRaw, 1.8)
            const cOut = (1 + xC) * (1 + xC)
            const invR = r > 1e-12 ? 1 / r : 0
            const drF =
              (y0 * upwindD1(f, i, j, k, 0, y0) +
                y1 * upwindD1(f, i, j, k, 1, y1) +
                y2 * upwindD1(f, i, j, k, 2, y2)) *
              invR
            const drP =
              (y0 * upwindD1(p, i, j, k, 0, y0) +
                y1 * upwindD1(p, i, j, k, 1, y1) +
                y2 * upwindD1(p, i, j, k, 2, y2)) *
              invR
            of[id] = -cOut * (drF + f[id]! * invR)
            op[id] = -cOut * (drP + p[id]! * invR)
            continue
          }
          const xEff = xRaw <= 1.55 ? xRaw : 1.55 + 0.25 * Math.tanh((xRaw - 1.55) / 0.25)
          let chi = 1
          if (xRaw > chiStart) {
            const s = (xRaw - chiStart) / 0.45
            if (s >= 1) {
              chi = 0
            } else {
              const u = 1 - s * s * s
              chi = u * u * u * u
            }
          }
          const scaleY = xRaw > 1e-12 ? xEff / xRaw : 1
          const ye0 = y0 * scaleY
          const ye1 = y1 * scaleY
          const ye2 = y2 * scaleY
          const rhoEff2 = rho2 * scaleY * scaleY
          const x2 = xEff * xEff
          const om = (1 - x2) * chi
          const opX = 1 + x2
          const angC2 = opX * opX
          const radialC2 = (1 - x2) * (1 - x2) * chi
          const hessCoeff = xRaw <= chiStart ? 4 * invS2 : (angC2 - radialC2) / rhoEff2
          const fc = f[id]!
          const pc = p[id]!

          let df0: number
          let df1: number
          let df2: number
          let dp0: number
          let dp1: number
          let dp2: number
          let dxx: number
          let dyy: number
          let dzz: number
          let dxy: number
          let dxz: number
          let dyz: number
          let lap: number
          if (isD4) {
            df0 = (f[id - 2 * l2]! - 8 * f[id - l2]! + 8 * f[id + l2]! - f[id + 2 * l2]!) * c12
            df1 = (f[id - 2 * lGrid]! - 8 * f[id - lGrid]! + 8 * f[id + lGrid]! - f[id + 2 * lGrid]!) * c12
            df2 = (f[id - 2]! - 8 * f[id - 1]! + 8 * f[id + 1]! - f[id + 2]!) * c12
            dp0 = (p[id - 2 * l2]! - 8 * p[id - l2]! + 8 * p[id + l2]! - p[id + 2 * l2]!) * c12
            dp1 = (p[id - 2 * lGrid]! - 8 * p[id - lGrid]! + 8 * p[id + lGrid]! - p[id + 2 * lGrid]!) * c12
            dp2 = (p[id - 2]! - 8 * p[id - 1]! + 8 * p[id + 1]! - p[id + 2]!) * c12
            dxx = (-f[id - 2 * l2]! + 16 * f[id - l2]! - 30 * fc + 16 * f[id + l2]! - f[id + 2 * l2]!) * c12h2
            dyy = (-f[id - 2 * lGrid]! + 16 * f[id - lGrid]! - 30 * fc + 16 * f[id + lGrid]! - f[id + 2 * lGrid]!) * c12h2
            dzz = (-f[id - 2]! + 16 * f[id - 1]! - 30 * fc + 16 * f[id + 1]! - f[id + 2]!) * c12h2
            lap = (4 * d4Lap18(f, id, 1) - d4Lap18(f, id, 2)) / 3
            const d1yAt = (di: number): number => {
              const q = id + di * l2
              return f[q - 2 * lGrid]! - 8 * f[q - lGrid]! + 8 * f[q + lGrid]! - f[q + 2 * lGrid]!
            }
            dxy = (d1yAt(-2) - 8 * d1yAt(-1) + 8 * d1yAt(1) - d1yAt(2)) * c144h2
            const d1zAt = (di: number): number => {
              const q = id + di * l2
              return f[q - 2]! - 8 * f[q - 1]! + 8 * f[q + 1]! - f[q + 2]!
            }
            dxz = (d1zAt(-2) - 8 * d1zAt(-1) + 8 * d1zAt(1) - d1zAt(2)) * c144h2
            const d1zY = (dj: number): number => {
              const q = id + dj * lGrid
              return f[q - 2]! - 8 * f[q - 1]! + 8 * f[q + 1]! - f[q + 2]!
            }
            dyz = (d1zY(-2) - 8 * d1zY(-1) + 8 * d1zY(1) - d1zY(2)) * c144h2
          } else {
            df0 = (f[id + l2]! - f[id - l2]!) * c2
            df1 = (f[id + lGrid]! - f[id - lGrid]!) * c2
            df2 = (f[id + 1]! - f[id - 1]!) * c2
            dp0 = (p[id + l2]! - p[id - l2]!) * c2
            dp1 = (p[id + lGrid]! - p[id - lGrid]!) * c2
            dp2 = (p[id + 1]! - p[id - 1]!) * c2
            dxx = (f[id + l2]! - 2 * fc + f[id - l2]!) * invH2
            dyy = (f[id + lGrid]! - 2 * fc + f[id - lGrid]!) * invH2
            dzz = (f[id + 1]! - 2 * fc + f[id - 1]!) * invH2
            dxy = (f[id + l2 + lGrid]! - f[id + l2 - lGrid]! - f[id - l2 + lGrid]! + f[id - l2 - lGrid]!) * c4h2
            dxz = (f[id + l2 + 1]! - f[id + l2 - 1]! - f[id - l2 + 1]! + f[id - l2 - 1]!) * c4h2
            dyz = (f[id + lGrid + 1]! - f[id + lGrid - 1]! - f[id - lGrid + 1]! + f[id - lGrid - 1]!) * c4h2
            lap = dxx + dyy + dzz
          }
          const yDotDf = ye0 * df0 + ye1 * df1 + ye2 * df2
          const yDotDp = ye0 * dp0 + ye1 * dp1 + ye2 * dp2
          const yHessY =
            ye0 * ye0 * dxx +
            ye1 * ye1 * dyy +
            ye2 * ye2 * dzz +
            2 * (ye0 * ye1 * dxy + ye0 * ye2 * dxz + ye1 * ye2 * dyz)
          const massFac = (2 * om * (3 + x2) * invS2) / opX
          const dampFac = ((6 + 2 * x2) * invS) / opX
          of[id] = pc
          op[id] =
            -4 * invS * yDotDp -
            dampFac * pc +
            angC2 * lap -
            hessCoeff * yHessY -
            (8 * invS2 + massFac) * yDotDf -
            massFac * fc
        }
      }
    }
  }

  const leb26 = buildLebedev26()
  const y20Norm = Math.sqrt(5 / (16 * PI))

  const lag4W = (t: number): readonly [number, number, number, number] => [
    (-t * (t - 1) * (t - 2)) / 6,
    ((t + 1) * (t - 1) * (t - 2)) / 2,
    (-(t + 1) * t * (t - 2)) / 2,
    ((t + 1) * t * (t - 1)) / 6,
  ]
  const interpCubic = (field: Float64Array, x0: number, x1: number, x2: number): number => {
    const fx = (x0 + rBox) / h
    const fy = (x1 + rBox) / h
    const fz = (x2 + rBox) / h
    const ix = Math.max(1, Math.min(lGrid - 3, Math.floor(fx)))
    const iy = Math.max(1, Math.min(lGrid - 3, Math.floor(fy)))
    const iz = Math.max(1, Math.min(lGrid - 3, Math.floor(fz)))
    const wx = lag4W(fx - ix)
    const wy = lag4W(fy - iy)
    const wz = lag4W(fz - iz)
    let s = 0
    for (let a = 0; a < 4; a++) {
      let sy = 0
      const baseA = (ix + a - 1) * l2
      for (let b = 0; b < 4; b++) {
        let sz = 0
        const baseAB = baseA + (iy + b - 1) * lGrid + (iz - 1)
        for (let c = 0; c < 4; c++) sz += wz[c]! * field[baseAB + c]!
        sy += wy[b]! * sz
      }
      s += wx[a]! * sy
    }
    return s
  }

  const extractL20NewsOnScri = (pField: Float64Array): number => {
    let projSum = 0
    for (let qi = 0; qi < leb26.length; qi++) {
      const q = leb26[qi]!
      const val = sScri * interpCubic(pField, sScri * q.n0, sScri * q.n1, sScri * q.n2)
      const cosA = q.n0 * ax0 + q.n1 * ax1 + q.n2 * ax2
      const y20 = y20Norm * (3 * cosA * cosA - 1)
      projSum += q.wt * val * y20
    }
    return projSum
  }

  const nSteps = Math.ceil(tEnd3d / (cfl * h))
  const dt = tEnd3d / nSteps
  const series = new Float64Array(nSteps + 1)
  const k1f = new Float64Array(n3)
  const k1p = new Float64Array(n3)
  const k2f = new Float64Array(n3)
  const k2p = new Float64Array(n3)
  const k3f = new Float64Array(n3)
  const k3p = new Float64Array(n3)
  const k4f = new Float64Array(n3)
  const k4p = new Float64Array(n3)
  const tf = new Float64Array(n3)
  const tp = new Float64Array(n3)

  series[0] = extractL20NewsOnScri(pi)
  let l2Int = 0
  for (let step = 0; step < nSteps; step++) {
    rhs(phi, pi, k1f, k1p)
    for (let q = 0; q < n3; q++) {
      tf[q] = phi[q]! + 0.5 * dt * k1f[q]!
      tp[q] = pi[q]! + 0.5 * dt * k1p[q]!
    }
    rhs(tf, tp, k2f, k2p)
    for (let q = 0; q < n3; q++) {
      tf[q] = phi[q]! + 0.5 * dt * k2f[q]!
      tp[q] = pi[q]! + 0.5 * dt * k2p[q]!
    }
    rhs(tf, tp, k3f, k3p)
    for (let q = 0; q < n3; q++) {
      tf[q] = phi[q]! + dt * k3f[q]!
      tp[q] = pi[q]! + dt * k3p[q]!
    }
    rhs(tf, tp, k4f, k4p)
    for (let q = 0; q < n3; q++) {
      phi[q] = phi[q]! + (dt / 6) * (k1f[q]! + 2 * k2f[q]! + 2 * k3f[q]! + k4f[q]!)
      pi[q] = pi[q]! + (dt / 6) * (k1p[q]! + 2 * k2p[q]! + 2 * k3p[q]! + k4p[q]!)
    }
    const curN = extractL20NewsOnScri(pi)
    const prevN = series[step]!
    series[step + 1] = curN
    l2Int += 0.5 * dt * (prevN * prevN + curN * curN)
  }
  return { series, dt, newsL2: Math.sqrt(l2Int) }
}

function l2SeriesDiffRel(a: Float64Array, b: Float64Array, dt: number, normA: number): number {
  let s = 0
  for (let i = 0; i < a.length - 1; i++) {
    const d0 = a[i]! - b[i]!
    const d1 = a[i + 1]! - b[i + 1]!
    s += 0.5 * dt * (d0 * d0 + d1 * d1)
  }
  return Math.sqrt(s) / Math.max(1e-30, normA)
}

function l2Diff(a: Float64Array, b: Float64Array): number {
  let s = 0
  for (let i = 0; i < a.length; i++) {
    const d = a[i]! - b[i]!
    s += d * d
  }
  return Math.sqrt(s / a.length)
}

export function runPart2HyperboloidalScri(isSmoke: boolean): Part2HyperboloidalScriReport {
  const sScri = 4.0
  const tEnd = 15.0
  const { run: d480, newsSamples: nD480 } = runHyperboloidalRadial(80, sScri, tEnd, 4, 2, true)
  const { run: d4160, newsSamples: nD4160 } = runHyperboloidalRadial(160, sScri, tEnd, 4, 2, true)
  const { run: d4320, newsSamples: nD4320 } = runHyperboloidalRadial(320, sScri, tEnd, 4, 2, true)
  const { run: d4Sbp42320 } = runHyperboloidalRadial(320, sScri, tEnd, 4, 2, false)

  const { run: z380, newsSamples: nZ380 } = runHyperboloidalRadial(80, sScri, tEnd, 2, 2, false)
  const { run: z3160, newsSamples: nZ3160 } = runHyperboloidalRadial(160, sScri, tEnd, 2, 2, false)
  const { run: z3320, newsSamples: nZ3320 } = runHyperboloidalRadial(320, sScri, tEnd, 2, 2, false)

  const eD41 = l2Diff(nD480, nD4160)
  const eD42 = l2Diff(nD4160, nD4320)
  const d4ConvergenceOrder = Math.log2(eD41 / Math.max(1e-30, eD42))

  const eZ31 = l2Diff(nZ380, nZ3160)
  const eZ32 = l2Diff(nZ3160, nZ3320)
  const z3ConvergenceOrder = Math.log2(eZ31 / Math.max(1e-30, eZ32))

  const dirichletBoxReflectionRatio = runTruncatedBoxControl(128, sScri, tEnd, false)
  const sommerfeldBoxReflectionRatio = runTruncatedBoxControl(128, sScri, 5.5, true)

  const leb = verifyLebedev26Quadrature()
  const lRungs: readonly [number, number, number] = isSmoke ? [17, 19, 21] : [17, 21, 25]
  const evalRung = (lg: number): Scri3dIsotropyRung => {
    const da = run3dHyperboloidalIsotropy(lg, true, [0, 0, 1], false)
    const dd = run3dHyperboloidalIsotropy(lg, true, [1, 1, 1], false)
    const za = run3dHyperboloidalIsotropy(lg, false, [0, 0, 1], false)
    const zd = run3dHyperboloidalIsotropy(lg, false, [1, 1, 1], false)
    const d4An = l2SeriesDiffRel(da.series, dd.series, da.dt, da.newsL2)
    const z3An = l2SeriesDiffRel(za.series, zd.series, za.dt, za.newsL2)
    return {
      lGrid: lg,
      d4NewsL2Axis: da.newsL2,
      d4NewsL2Diag: dd.newsL2,
      z3NewsL2Axis: za.newsL2,
      z3NewsL2Diag: zd.newsL2,
      d4Anisotropy: d4An,
      z3Anisotropy: z3An,
      d4OverZ3Gain: z3An / Math.max(1e-30, d4An),
    }
  }
  const r0 = evalRung(lRungs[0])
  const r1 = evalRung(lRungs[1])
  const r2 = evalRung(lRungs[2])
  const scri3dRungs: readonly [Scri3dIsotropyRung, Scri3dIsotropyRung, Scri3dIsotropyRung] = [r0, r1, r2]
  const ohSymmetryL0QuadrupoleNull = run3dHyperboloidalIsotropy(lRungs[2], true, [0, 0, 1], true).newsL2

  return {
    sScri,
    tEnd,
    d4Order4N80: d480,
    d4Order4N160: d4160,
    d4Order4N320: d4320,
    d4Sbp42N320: d4Sbp42320,
    z3Order2N80: z380,
    z3Order2N160: z3160,
    z3Order2N320: z3320,
    d4ConvergenceOrder,
    z3ConvergenceOrder,
    dirichletBoxReflectionRatio,
    sommerfeldBoxReflectionRatio,
    lebedev26Y20AxisNormErr: leb.y20AxisNormErr,
    lebedev26Y20DiagNormErr: leb.y20DiagNormErr,
    lebedev26OhL0NullErr: leb.ohL0NullErr,
    scri3dRungs,
    l3dCoarse: r0.lGrid,
    l3dFine: r2.lGrid,
    d43dScriAnisotropyCoarse: r0.d4Anisotropy,
    z33dScriAnisotropyCoarse: r0.z3Anisotropy,
    d4OverZ3IsotropyGainCoarse: r0.d4OverZ3Gain,
    d43dScriAnisotropy: r2.d4Anisotropy,
    z33dScriAnisotropy: r2.z3Anisotropy,
    d4OverZ3IsotropyGain: r2.d4OverZ3Gain,
    ohSymmetryL0QuadrupoleNull,
  }
}

// =================================================================================================
// PART 3: ARBITRARY NON-CONFORMAL CURVED 4D D_4 LATTICE NEUBERGER OVERLAP (C^2 > 0 WEYL CURVATURE!)
// =================================================================================================

interface Mat4C {
  readonly re: Float64Array // length 16
  readonly im: Float64Array // length 16
}

function mat4Zero(): Mat4C {
  return { re: new Float64Array(16), im: new Float64Array(16) }
}

function mat4Id(): Mat4C {
  const m = mat4Zero()
  m.re[0] = 1
  m.re[5] = 1
  m.re[10] = 1
  m.re[15] = 1
  return m
}

function mat4Mul(a: Mat4C, b: Mat4C): Mat4C {
  const c = mat4Zero()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 4; k++) {
        const ar = a.re[i * 4 + k]!
        const ai = a.im[i * 4 + k]!
        const br = b.re[k * 4 + j]!
        const bi = b.im[k * 4 + j]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      c.re[i * 4 + j] = sr
      c.im[i * 4 + j] = si
    }
  }
  return c
}

function mat4Dag(a: Mat4C): Mat4C {
  const c = mat4Zero()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      c.re[i * 4 + j] = a.re[j * 4 + i]!
      c.im[i * 4 + j] = -a.im[j * 4 + i]!
    }
  }
  return c
}

function mat4FrobDiff(a: Mat4C, b: Mat4C): number {
  let s = 0
  for (let i = 0; i < 16; i++) {
    const dr = a.re[i]! - b.re[i]!
    const di = a.im[i]! - b.im[i]!
    s += dr * dr + di * di
  }
  return Math.sqrt(s)
}

function buildEuclideanGammas(): { gam: readonly Mat4C[]; gam5Diag: readonly number[] } {
  const sig: readonly (readonly (readonly [number, number])[])[] = [
    [
      [1, 0],
      [0, 0],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0],
      [0, -1],
      [0, -1],
      [0, 0],
    ],
    [
      [0, 0],
      [-1, 0],
      [1, 0],
      [0, 0],
    ],
    [
      [0, -1],
      [0, 0],
      [0, 0],
      [0, 1],
    ],
  ]
  const bsig: readonly (readonly (readonly [number, number])[])[] = [
    [
      [1, 0],
      [0, 0],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0],
      [0, 1],
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 0],
    ],
    [
      [0, 1],
      [0, 0],
      [0, 0],
      [0, -1],
    ],
  ]
  const gam: Mat4C[] = []
  for (let a = 0; a < 4; a++) {
    const m = mat4Zero()
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const s = sig[a]![r * 2 + c]!
        const bs = bsig[a]![r * 2 + c]!
        m.re[r * 4 + (2 + c)] = s[0]
        m.im[r * 4 + (2 + c)] = s[1]
        m.re[(2 + r) * 4 + c] = bs[0]
        m.im[(2 + r) * 4 + c] = bs[1]
      }
    }
    gam.push(m)
  }
  return { gam, gam5Diag: [-1, -1, 1, 1] }
}

function spin4ExpFromTheta(
  gam: readonly Mat4C[],
  thetaAb: readonly Float64Array[],
  scale: number,
): Mat4C {
  const x = mat4Zero()
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      const w = 0.5 * scale * thetaAb[a]![b]!
      if (Math.abs(w) < 1e-18) continue
      const gab = mat4Mul(gam[a]!, gam[b]!)
      for (let i = 0; i < 16; i++) {
        x.re[i] = x.re[i]! + gab.re[i]! * w
        x.im[i] = x.im[i]! + gab.im[i]! * w
      }
    }
  }
  const expSu2 = (b00Im: number, b01Re: number, b01Im: number): readonly [C64, C64, C64, C64] => {
    const vz = b00Im
    const vx = b01Im
    const vy = b01Re
    const th = Math.sqrt(vx * vx + vy * vy + vz * vz)
    const c = Math.cos(th)
    const sinc = th < 1e-12 ? 1 - (th * th) / 6 : Math.sin(th) / th
    return [
      cNew(c, sinc * vz),
      cNew(sinc * vy, sinc * vx),
      cNew(-sinc * vy, sinc * vx),
      cNew(c, -sinc * vz),
    ]
  }
  const ul = expSu2(x.im[0]!, x.re[1]!, x.im[1]!)
  const ur = expSu2(x.im[10]!, x.re[11]!, x.im[11]!)
  const out = mat4Zero()
  const setBlk = (off: number, u: readonly [C64, C64, C64, C64]): void => {
    out.re[off * 4 + off] = u[0].re
    out.im[off * 4 + off] = u[0].im
    out.re[off * 4 + off + 1] = u[1].re
    out.im[off * 4 + off + 1] = u[1].im
    out.re[(off + 1) * 4 + off] = u[2].re
    out.im[(off + 1) * 4 + off] = u[2].im
    out.re[(off + 1) * 4 + off + 1] = u[3].re
    out.im[(off + 1) * 4 + off + 1] = u[3].im
  }
  setBlk(0, ul)
  setBlk(2, ur)
  return out
}

function buildD4Roots(): readonly (readonly [number, number, number, number])[] {
  const roots: (readonly [number, number, number, number])[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const e: [number, number, number, number] = [0, 0, 0, 0]
          e[a] = sa
          e[b] = sb
          roots.push(e)
        }
      }
    }
  }
  return roots
}

function hermitianEigen(
  n: number,
  hRe: Float64Array,
  hIm: Float64Array,
): { eigs: Float64Array; vecRe: Float64Array; vecIm: Float64Array } {
  const aRe = new Float64Array(hRe)
  const aIm = new Float64Array(hIm)
  const qRe = new Float64Array(n * n)
  const qIm = new Float64Array(n * n)
  for (let i = 0; i < n; i++) qRe[i * n + i] = 1
  const d = new Float64Array(n)
  const e = new Float64Array(n)
  const uRe = new Float64Array(n)
  const uIm = new Float64Array(n)
  const pRe = new Float64Array(n)
  const pIm = new Float64Array(n)

  for (let k = 0; k < n - 1; k++) {
    let norm2 = 0
    for (let i = k + 1; i < n; i++) {
      const re = aRe[i * n + k]!
      const im = aIm[i * n + k]!
      norm2 += re * re + im * im
    }
    const norm = Math.sqrt(norm2)
    if (norm < 1e-30) {
      e[k] = 0
      continue
    }
    const x0Re = aRe[(k + 1) * n + k]!
    const x0Im = aIm[(k + 1) * n + k]!
    const x0Abs = Math.hypot(x0Re, x0Im)
    const phRe = x0Abs > 1e-30 ? x0Re / x0Abs : 1
    const phIm = x0Abs > 1e-30 ? x0Im / x0Abs : 0
    uRe[k + 1] = x0Re + phRe * norm
    uIm[k + 1] = x0Im + phIm * norm
    let uNorm2 = uRe[k + 1]! ** 2 + uIm[k + 1]! ** 2
    for (let i = k + 2; i < n; i++) {
      uRe[i] = aRe[i * n + k]!
      uIm[i] = aIm[i * n + k]!
      uNorm2 += uRe[i]! ** 2 + uIm[i]! ** 2
    }
    const beta = 2 / uNorm2
    for (let i = k + 1; i < n; i++) {
      let sr = 0
      let si = 0
      const rowI = i * n
      for (let j = k + 1; j < n; j++) {
        const ar = aRe[rowI + j]!
        const ai = aIm[rowI + j]!
        const ur = uRe[j]!
        const ui = uIm[j]!
        sr += ar * ur - ai * ui
        si += ar * ui + ai * ur
      }
      pRe[i] = beta * sr
      pIm[i] = beta * si
    }
    let udP = 0
    for (let i = k + 1; i < n; i++) udP += uRe[i]! * pRe[i]! + uIm[i]! * pIm[i]!
    const alpha = 0.5 * beta * udP
    for (let i = k + 1; i < n; i++) {
      pRe[i] = pRe[i]! - alpha * uRe[i]!
      pIm[i] = pIm[i]! - alpha * uIm[i]!
    }
    for (let i = k + 1; i < n; i++) {
      const ur = uRe[i]!
      const ui = uIm[i]!
      const pr = pRe[i]!
      const piv = pIm[i]!
      const rowI = i * n
      for (let j = k + 1; j < n; j++) {
        const urj = uRe[j]!
        const uij = uIm[j]!
        const prj = pRe[j]!
        const pij = pIm[j]!
        aRe[rowI + j] = aRe[rowI + j]! - (ur * prj + ui * pij + (pr * urj + piv * uij))
        aIm[rowI + j] = aIm[rowI + j]! - (ui * prj - ur * pij + (piv * urj - pr * uij))
      }
    }
    for (let i = 0; i < n; i++) {
      let sr = 0
      let si = 0
      const rowI = i * n
      for (let j = k + 1; j < n; j++) {
        const qr = qRe[rowI + j]!
        const qi = qIm[rowI + j]!
        sr += qr * uRe[j]! - qi * uIm[j]!
        si += qr * uIm[j]! + qi * uRe[j]!
      }
      const br = beta * sr
      const bi = beta * si
      for (let j = k + 1; j < n; j++) {
        qRe[rowI + j] = qRe[rowI + j]! - (br * uRe[j]! + bi * uIm[j]!)
        qIm[rowI + j] = qIm[rowI + j]! - (bi * uRe[j]! - br * uIm[j]!)
      }
    }
    const dpRe = -phRe
    const dpIm = -phIm
    for (let j = k + 2; j < n; j++) {
      const rr = aRe[(k + 1) * n + j]!
      const ri = aIm[(k + 1) * n + j]!
      const nr = rr * dpRe + ri * dpIm
      const ni = ri * dpRe - rr * dpIm
      aRe[(k + 1) * n + j] = nr
      aIm[(k + 1) * n + j] = ni
      aRe[j * n + (k + 1)] = nr
      aIm[j * n + (k + 1)] = -ni
    }
    for (let i = 0; i < n; i++) {
      const qr = qRe[i * n + (k + 1)]!
      const qi = qIm[i * n + (k + 1)]!
      qRe[i * n + (k + 1)] = qr * dpRe - qi * dpIm
      qIm[i * n + (k + 1)] = qr * dpIm + qi * dpRe
    }
    e[k] = norm
  }
  for (let i = 0; i < n; i++) d[i] = aRe[i * n + i]!

  const eWork = new Float64Array(n)
  for (let i = 0; i < n - 1; i++) eWork[i] = e[i]!
  const z = new Float64Array(n * n)
  for (let i = 0; i < n; i++) z[i * n + i] = 1

  for (let lIdx = 0; lIdx < n; lIdx++) {
    let iter = 0
    while (true) {
      let m = lIdx
      while (m + 1 < n) {
        const dd = Math.abs(d[m]!) + Math.abs(d[m + 1]!)
        if (Math.abs(eWork[m]!) <= 1e-15 * dd) break
        m++
      }
      if (m === lIdx) break
      iter++
      if (iter >= 200) throw new Error('QL tridiagonal convergence exceeded 200 iterations')
      let gVal = (d[lIdx + 1]! - d[lIdx]!) / (2 * eWork[lIdx]!)
      const rVal = Math.hypot(gVal, 1)
      gVal = d[m]! - d[lIdx]! + eWork[lIdx]! / (gVal + (gVal >= 0 ? rVal : -rVal))
      let s = 1
      let c = 1
      let pVal = 0
      for (let i = m - 1; i >= lIdx; i--) {
        const f = s * eWork[i]!
        const b = c * eWork[i]!
        const r2 = Math.hypot(f, gVal)
        eWork[i + 1] = r2
        if (r2 === 0) {
          d[i + 1] = d[i + 1]! - pVal
          eWork[m] = 0
          break
        }
        s = f / r2
        c = gVal / r2
        gVal = d[i + 1]! - pVal
        const r3 = (d[i]! - gVal) * s + 2 * c * b
        pVal = s * r3
        d[i + 1] = gVal + pVal
        gVal = c * r3 - b
        for (let row = 0; row < n; row++) {
          const z1 = z[row * n + i + 1]!
          const z0 = z[row * n + i]!
          z[row * n + i + 1] = s * z0 + c * z1
          z[row * n + i] = c * z0 - s * z1
        }
      }
      d[lIdx] = d[lIdx]! - pVal
      eWork[lIdx] = gVal
      eWork[m] = 0
    }
  }
  const vecRe = new Float64Array(n * n)
  const vecIm = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    for (let row = 0; row < n; row++) {
      let sr = 0
      let si = 0
      const rowOff = row * n
      for (let k = 0; k < n; k++) {
        const zk = z[k * n + col]!
        sr += qRe[rowOff + k]! * zk
        si += qIm[rowOff + k]! * zk
      }
      vecRe[col * n + row] = sr
      vecIm[col * n + row] = si
    }
  }
  return { eigs: d, vecRe, vecIm }
}

export type NonConformalMode =
  | 'unimodular_shear_k10'
  | 'unimodular_shear_k11'
  | 'conformal_ricci_zero_weyl'

function nonconformalFieldsAt(
  mode: NonConformalMode,
  kWave: number,
  eps: number,
  x0: number,
  x1: number,
): {
  sig: number
  sig0: number
  sig1: number
  lapSig: number
  phi: number
  phi0: number
  phi1: number
  phi00: number
  phi11: number
  phi01: number
} {
  const k2 = kWave * kWave
  if (mode === 'unimodular_shear_k10') {
    const c0 = Math.cos(kWave * x0)
    const s0 = Math.sin(kWave * x0)
    return {
      sig: 0,
      sig0: 0,
      sig1: 0,
      lapSig: 0,
      phi: eps * c0,
      phi0: -eps * kWave * s0,
      phi1: 0,
      phi00: -eps * k2 * c0,
      phi11: 0,
      phi01: 0,
    }
  }
  if (mode === 'unimodular_shear_k11') {
    const th = kWave * (x0 + x1)
    const c = Math.cos(th)
    const s = Math.sin(th)
    const d1 = -eps * kWave * s
    const d2 = -eps * k2 * c
    return {
      sig: 0,
      sig0: 0,
      sig1: 0,
      lapSig: 0,
      phi: eps * c,
      phi0: d1,
      phi1: d1,
      phi00: d2,
      phi11: d2,
      phi01: d2,
    }
  }
  const c0 = Math.cos(kWave * x0)
  const s0 = Math.sin(kWave * x0)
  const c1 = Math.cos(kWave * x1)
  const s1 = Math.sin(kWave * x1)
  return {
    sig: eps * (c0 + c1),
    sig0: -eps * kWave * s0,
    sig1: -eps * kWave * s1,
    lapSig: -eps * k2 * (c0 + c1),
    phi: 0,
    phi0: 0,
    phi1: 0,
    phi00: 0,
    phi11: 0,
    phi01: 0,
  }
}

export function nonconformalInvariantsOnD4(
  l: number,
  mode: NonConformalMode,
  eps: number,
): { intR: number; intR2: number; intC2: number; maxDetErr: number } {
  const kWave = (2 * PI) / l
  const volPerSite = 2
  let intR = 0
  let intR2 = 0
  let intC2 = 0
  let maxDetErr = 0
  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      for (let x2 = 0; x2 < l; x2++) {
        for (let x3 = 0; x3 < l; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 !== 0) continue
          const f = nonconformalFieldsAt(mode, kWave, eps, x0, x1)
          const detG = Math.exp(8 * f.sig) * Math.exp(2 * f.phi) * Math.exp(-2 * f.phi)
          const dErr = Math.abs(detG - 1)
          if (dErr > maxDetErr) maxDetErr = dErr

          const gradPhi2 = f.phi0 * f.phi0 + f.phi1 * f.phi1
          const gradSig2 = f.sig0 * f.sig0 + f.sig1 * f.sig1
          const rCore = -2 * gradPhi2 - 6 * f.lapSig - 6 * gradSig2
          intR += volPerSite * Math.exp(2 * f.sig) * rCore
          intR2 += volPerSite * rCore * rCore

          const r2323 = gradPhi2
          const r0202 = -(f.phi00 + f.phi0 * f.phi0)
          const r1212 = -(f.phi11 + f.phi1 * f.phi1)
          const r0212 = -(f.phi01 + f.phi0 * f.phi1)
          const r0303 = f.phi00 - f.phi0 * f.phi0
          const r1313 = f.phi11 - f.phi1 * f.phi1
          const r0313 = f.phi01 - f.phi0 * f.phi1
          const kretsch =
            4 * (r2323 * r2323 + r0202 * r0202 + r1212 * r1212 + r0303 * r0303 + r1313 * r1313) +
            8 * (r0212 * r0212 + r0313 * r0313)
          const r00 = -2 * f.phi0 * f.phi0
          const r11 = -2 * f.phi1 * f.phi1
          const r01 = -2 * f.phi0 * f.phi1
          const lapPhi = f.phi00 + f.phi11
          const ric2 = r00 * r00 + r11 * r11 + 2 * r01 * r01 + 2 * lapPhi * lapPhi
          const rBar = -2 * gradPhi2
          intC2 += volPerSite * (kretsch - 2 * ric2 + (1 / 3) * rBar * rBar)
        }
      }
    }
  }
  return { intR, intR2, intC2, maxDetErr }
}

export interface NonConformalRow {
  readonly family: NonConformalMode
  readonly eps: number
  readonly intSqrtGR: number
  readonly intSqrtGR2: number
  readonly intSqrtGC2: number
  readonly r2OverC2Ratio: number
  readonly maxDetGErr: number
  readonly maxLinkUnitarityErr: number
  readonly maxPlaquetteHolonomyNorm: number
  readonly maxNonAbelianCommutator: number
  readonly maxHwHermiticityErr: number
  readonly blockEquivErr: number
  readonly maxGwErr: number
  readonly minHwAbsEig: number
  readonly hkTrace: number
  readonly hkTraceNoSpin: number
  readonly deltaHkTrace: number
  readonly deltaSpinHkTrace: number
}

export interface Part3NonConformalOverlapReport {
  readonly l: number
  readonly nSites: number
  readonly hilbertDim: number
  readonly m0: number
  readonly tHk: number
  readonly unimodularK10Rows: readonly NonConformalRow[]
  readonly unimodularK11Rows: readonly NonConformalRow[]
  readonly conformalRicciRows: readonly NonConformalRow[]
  readonly unimodularMaxDetGErr: number
  readonly unimodularMaxR2OverC2: number
  readonly k11OverK10C2PerRRatio: number
  readonly unimodularLinearHSlope: number
  readonly unimodularTwoModeCR: number
  readonly unimodularTwoModeCW: number
  readonly unimodularTwoModeR2: number
  readonly unimodularSpinTwoModeCR: number
  readonly unimodularSpinTwoModeCW: number
  readonly unimodularSpinTwoModeR2: number
  readonly spinContributionFractionK10: number
  readonly spinContributionFractionK11: number
  readonly conformalRicciCR: number
  readonly conformalRicciR2: number
  readonly joint3invCR: number
  readonly joint3invCR2: number
  readonly joint3invCW: number
  readonly joint3invR2: number
  readonly joint3invSpinCR: number
  readonly joint3invSpinCR2: number
  readonly joint3invSpinCW: number
  readonly joint3invSpinR2: number
  readonly jointVsUniCWRelDiff: number
}

const CACHED_GAMMAS = buildEuclideanGammas()
const CACHED_D4_ROOTS = buildD4Roots()

export function evalNonconformalD4OverlapSingle(
  l: number,
  mode: NonConformalMode,
  eps: number,
  m0: number,
  tHk: number,
  checkFullEquiv: boolean,
  spinScale: number,
  computeDiagnostics: boolean,
  opts?: { readonly gwSgnScale?: number },
): {
  readonly intR: number
  readonly intR2: number
  readonly intC2: number
  readonly maxDetErr: number
  readonly maxUnitErr: number
  readonly maxPlaqNorm: number
  readonly maxNonAbelianComm: number
  readonly maxHermErr: number
  readonly blockEquivErr: number
  readonly maxGwErr: number
  readonly minHwEig: number
  readonly hkTrace: number
} {
  const gam = CACHED_GAMMAS.gam
  const gam5Diag = CACHED_GAMMAS.gam5Diag
  const roots = CACHED_D4_ROOTS
  const gwSgnScale = opts?.gwSgnScale ?? 1.0
  const kWave = (2 * PI) / l

  const { intR, intR2, intC2, maxDetErr } = computeDiagnostics
    ? nonconformalInvariantsOnD4(l, mode, eps)
    : { intR: 0, intR2: 0, intC2: 0, maxDetErr: 0 }

  const nBase = l * l
  const omegas: Mat4C[][] = Array.from({ length: nBase }, () => new Array<Mat4C>(24))
  const diracBlks: Mat4C[][] = Array.from({ length: nBase }, () => new Array<Mat4C>(24))
  const wilsonW: Float64Array[] = Array.from({ length: nBase }, () => new Float64Array(24))
  const th: Float64Array[] = [
    new Float64Array(4),
    new Float64Array(4),
    new Float64Array(4),
    new Float64Array(4),
  ]
  const id4 = mat4Id()
  let maxUnitErr = 0

  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      const bx = x0 * l + x1
      const fx = nonconformalFieldsAt(mode, kWave, eps, x0, x1)
      for (let ri = 0; ri < 24; ri++) {
        const e = roots[ri]!
        const y0 = remEuclid(x0 + e[0], l)
        const y1 = remEuclid(x1 + e[1], l)
        const fy = nonconformalFieldsAt(mode, kWave, eps, y0, y1)
        const fm = nonconformalFieldsAt(mode, kWave, eps, x0 + 0.5 * e[0], x1 + 0.5 * e[1])

        for (let r = 0; r < 4; r++) th[r]!.fill(0)
        const t01 = e[0] * fm.sig1 - e[1] * fm.sig0
        const ep = Math.exp(fm.phi)
        const em = Math.exp(-fm.phi)
        const t02 = -e[2] * (fm.sig0 + fm.phi0) * ep
        const t12 = -e[2] * (fm.sig1 + fm.phi1) * ep
        const t03 = -e[3] * (fm.sig0 - fm.phi0) * em
        const t13 = -e[3] * (fm.sig1 - fm.phi1) * em
        th[0]![1] = t01
        th[1]![0] = -t01
        th[0]![2] = t02
        th[2]![0] = -t02
        th[1]![2] = t12
        th[2]![1] = -t12
        th[0]![3] = t03
        th[3]![0] = -t03
        th[1]![3] = t13
        th[3]![1] = -t13

        const om = spin4ExpFromTheta(gam, th, spinScale)
        const omH = spin4ExpFromTheta(gam, th, 0.5 * spinScale)
        if (computeDiagnostics) {
          const uErr = mat4FrobDiff(mat4Mul(mat4Dag(om), om), id4)
          if (uErr > maxUnitErr) maxUnitErr = uErr
        }

        const sigAvg = 0.5 * (fx.sig + fy.sig)
        const phiAvg = 0.5 * (fx.phi + fy.phi)
        const eInv = [
          Math.exp(-sigAvg),
          Math.exp(-sigAvg),
          Math.exp(-sigAvg - phiAvg),
          Math.exp(-sigAvg + phiAvg),
        ]
        const gamV = mat4Zero()
        let vNorm2 = 0
        let trGinv = 0
        for (let a = 0; a < 4; a++) {
          const ei = eInv[a]!
          trGinv += ei * ei
          if (e[a]! !== 0) {
            const va = ei * e[a]!
            vNorm2 += va * va
            const ga = gam[a]!
            for (let q = 0; q < 16; q++) {
              gamV.re[q] = gamV.re[q]! + ga.re[q]! * va
              gamV.im[q] = gamV.im[q]! + ga.im[q]! * va
            }
          }
        }
        omegas[bx]![ri] = om
        diracBlks[bx]![ri] = mat4Mul(mat4Mul(omH, gamV), omH)
        wilsonW[bx]![ri] = 1.5 * vNorm2 - 0.5 * trGinv
      }
    }
  }

  let maxPlaqNorm = 0
  let maxNonAbelianComm = 0
  if (computeDiagnostics) {
    const rootMap = new Map<string, number>()
    for (let ri = 0; ri < 24; ri++) {
      const e = roots[ri]!
      rootMap.set(`${e[0]},${e[1]},${e[2]},${e[3]}`, ri)
    }
    const plaqsAtOrigin: Mat4C[] = []
    for (let x0 = 0; x0 < l; x0++) {
      for (let x1 = 0; x1 < l; x1++) {
        for (let r1i = 0; r1i < 24; r1i++) {
          const e1 = roots[r1i]!
          const y0 = remEuclid(x0 + e1[0], l)
          const y1 = remEuclid(x1 + e1[1], l)
          for (let r2i = 0; r2i < 24; r2i++) {
            const e2 = roots[r2i]!
            const r3i = rootMap.get(
              `${-(e1[0] + e2[0])},${-(e1[1] + e2[1])},${-(e1[2] + e2[2])},${-(e1[3] + e2[3])}`,
            )
            if (r3i !== undefined) {
              const z0 = remEuclid(y0 + e2[0], l)
              const z1 = remEuclid(y1 + e2[1], l)
              const hol = mat4Mul(
                mat4Mul(omegas[x0 * l + x1]![r1i]!, omegas[y0 * l + y1]![r2i]!),
                omegas[z0 * l + z1]![r3i]!,
              )
              const diff = mat4FrobDiff(hol, id4)
              if (diff > maxPlaqNorm) maxPlaqNorm = diff
              if (x0 === 0 && x1 === 0 && plaqsAtOrigin.length < 48) plaqsAtOrigin.push(hol)
            }
          }
        }
      }
    }
    for (let i = 0; i < plaqsAtOrigin.length; i++) {
      for (let j = i + 1; j < plaqsAtOrigin.length; j++) {
        const comm = mat4FrobDiff(
          mat4Mul(plaqsAtOrigin[i]!, plaqsAtOrigin[j]!),
          mat4Mul(plaqsAtOrigin[j]!, plaqsAtOrigin[i]!),
        )
        if (comm > maxNonAbelianComm) maxNonAbelianComm = comm
      }
    }
  }

  const dimBlk = nBase * 4
  const halfDim = dimBlk >> 1
  const negIdx = new Int32Array(halfDim)
  const posIdx = new Int32Array(halfDim)
  let ni = 0
  let pi = 0
  for (let r = 0; r < dimBlk; r++) {
    if (gam5Diag[r % 4]! < 0) negIdx[ni++] = r
    else posIdx[pi++] = r
  }

  let maxHermErr = 0
  let maxGwErr = 0
  let minHwEig = Infinity
  let hkTrace = 0
  const blkMatsRe: Float64Array[] = []
  const blkMatsIm: Float64Array[] = []

  for (let n2 = 0; n2 < l; n2++) {
    for (let n3 = 0; n3 < l / 2; n3++) {
      const k2 = (2 * PI * n2) / l
      const k3 = (2 * PI * n3) / l
      const hwRe = new Float64Array(dimBlk * dimBlk)
      const hwIm = new Float64Array(dimBlk * dimBlk)

      for (let x0 = 0; x0 < l; x0++) {
        for (let x1 = 0; x1 < l; x1++) {
          const bx = x0 * l + x1
          let diagW = 0
          const wRow = wilsonW[bx]!
          for (let ri = 0; ri < 24; ri++) diagW += wRow[ri]!
          const diagVal = diagW / 12 - m0
          for (let s = 0; s < 4; s++) {
            const idxD = bx * 4 + s
            hwRe[idxD * dimBlk + idxD] = hwRe[idxD * dimBlk + idxD]! + gam5Diag[s]! * diagVal
          }
          for (let ri = 0; ri < 24; ri++) {
            const e = roots[ri]!
            const y0 = remEuclid(x0 + e[0], l)
            const y1 = remEuclid(x1 + e[1], l)
            const by = y0 * l + y1
            const wWil = wRow[ri]!
            const ang = k2 * e[2] + k3 * e[3]
            const phRe = Math.cos(ang)
            const phIm = Math.sin(ang)
            const dBlk = diracBlks[bx]![ri]!
            const om = omegas[bx]![ri]!
            for (let r = 0; r < 4; r++) {
              const row = bx * 4 + r
              const g5 = gam5Diag[r]!
              for (let c = 0; c < 4; c++) {
                const col = by * 4 + c
                const idx4 = r * 4 + c
                const hr0 = dBlk.re[idx4]! / 24 - (om.re[idx4]! * wWil) / 12
                const hi0 = dBlk.im[idx4]! / 24 - (om.im[idx4]! * wWil) / 12
                const hRe = (hr0 * phRe - hi0 * phIm) * g5
                const hIm = (hr0 * phIm + hi0 * phRe) * g5
                hwRe[row * dimBlk + col] = hwRe[row * dimBlk + col]! + hRe
                hwIm[row * dimBlk + col] = hwIm[row * dimBlk + col]! + hIm
              }
            }
          }
        }
      }

      if (computeDiagnostics) {
        let hErr2 = 0
        for (let r = 0; r < dimBlk; r++) {
          for (let c = 0; c < dimBlk; c++) {
            const dr = hwRe[r * dimBlk + c]! - hwRe[c * dimBlk + r]!
            const di = hwIm[r * dimBlk + c]! + hwIm[c * dimBlk + r]!
            hErr2 += dr * dr + di * di
          }
        }
        maxHermErr = Math.max(maxHermErr, Math.sqrt(hErr2))
      }
      if (checkFullEquiv) {
        blkMatsRe.push(new Float64Array(hwRe))
        blkMatsIm.push(new Float64Array(hwIm))
      }

      const { eigs, vecRe: vre, vecIm: vim } = hermitianEigen(dimBlk, hwRe, hwIm)
      for (let m = 0; m < dimBlk; m++) {
        const ae = Math.abs(eigs[m]!)
        if (ae < minHwEig) minHwEig = ae
      }

      const sgnRe = new Float64Array(dimBlk * dimBlk)
      const sgnIm = new Float64Array(dimBlk * dimBlk)
      for (let m = 0; m < dimBlk; m++) {
        const sEv = (eigs[m]! >= 0 ? 1 : -1) * gwSgnScale
        const base = m * dimBlk
        for (let r = 0; r < dimBlk; r++) {
          const vr = vre[base + r]! * sEv
          const vi = vim[base + r]! * sEv
          const rowOff = r * dimBlk
          for (let c = 0; c < dimBlk; c++) {
            const wr = vre[base + c]!
            const wi = vim[base + c]!
            sgnRe[rowOff + c] = sgnRe[rowOff + c]! + (vr * wr + vi * wi)
            sgnIm[rowOff + c] = sgnIm[rowOff + c]! + (vi * wr - vr * wi)
          }
        }
      }

      if (computeDiagnostics) {
        const dovRe = new Float64Array(dimBlk * dimBlk)
        const dovIm = new Float64Array(dimBlk * dimBlk)
        for (let r = 0; r < dimBlk; r++) {
          const g5 = gam5Diag[r % 4]!
          const rowOff = r * dimBlk
          for (let c = 0; c < dimBlk; c++) {
            dovRe[rowOff + c] = (r === c ? 1 : 0) + g5 * sgnRe[rowOff + c]!
            dovIm[rowOff + c] = g5 * sgnIm[rowOff + c]!
          }
        }
        let gwErr2 = 0
        for (let r = 0; r < dimBlk; r++) {
          const g5R = gam5Diag[r % 4]!
          const rowOff = r * dimBlk
          for (let c = 0; c < dimBlk; c++) {
            const g5C = gam5Diag[c % 4]!
            const lhsRe = dovRe[rowOff + c]! * (g5C + g5R)
            const lhsIm = dovIm[rowOff + c]! * (g5C + g5R)
            let rhsRe = 0
            let rhsIm = 0
            for (let k = 0; k < dimBlk; k++) {
              const g5K = gam5Diag[k % 4]!
              const ar = dovRe[rowOff + k]!
              const ai = dovIm[rowOff + k]!
              const br = dovRe[k * dimBlk + c]!
              const bi = dovIm[k * dimBlk + c]!
              rhsRe += g5K * (ar * br - ai * bi)
              rhsIm += g5K * (ar * bi + ai * br)
            }
            const dr = lhsRe - rhsRe
            const di = lhsIm - rhsIm
            gwErr2 += dr * dr + di * di
          }
        }
        maxGwErr = Math.max(maxGwErr, Math.sqrt(gwErr2))
      }

      const ddNegRe = new Float64Array(halfDim * halfDim)
      const ddNegIm = new Float64Array(halfDim * halfDim)
      const ddPosRe = new Float64Array(halfDim * halfDim)
      const ddPosIm = new Float64Array(halfDim * halfDim)
      for (let a = 0; a < halfDim; a++) {
        const ra = negIdx[a]!
        const pa = posIdx[a]!
        for (let b = 0; b < halfDim; b++) {
          const rb = negIdx[b]!
          const pb = posIdx[b]!
          const dab = a === b ? 2 : 0
          ddNegRe[a * halfDim + b] = dab - 2 * sgnRe[ra * dimBlk + rb]!
          ddNegIm[a * halfDim + b] = -2 * sgnIm[ra * dimBlk + rb]!
          ddPosRe[a * halfDim + b] = dab + 2 * sgnRe[pa * dimBlk + pb]!
          ddPosIm[a * halfDim + b] = 2 * sgnIm[pa * dimBlk + pb]!
        }
      }
      const negEigs = hermitianEigen(halfDim, ddNegRe, ddNegIm).eigs
      const posEigs = hermitianEigen(halfDim, ddPosRe, ddPosIm).eigs
      for (let i = 0; i < halfDim; i++) {
        hkTrace += Math.exp(-tHk * Math.max(0, negEigs[i]!))
        hkTrace += Math.exp(-tHk * Math.max(0, posEigs[i]!))
      }
    }
  }

  let blockEquivErr = 0
  if (checkFullEquiv) {
    const sites: (readonly [number, number, number, number])[] = []
    for (let x0 = 0; x0 < l; x0++) {
      for (let x1 = 0; x1 < l; x1++) {
        for (let x2 = 0; x2 < l; x2++) {
          for (let x3 = 0; x3 < l; x3++) {
            if ((x0 + x1 + x2 + x3) % 2 === 0) sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
    const n2T = 1
    const n3T = 1
    const k2 = (2 * PI * n2T) / l
    const k3 = (2 * PI * n3T) / l
    const blkIdx = n2T * (l / 2) + n3T
    const siteIdx = new Map<string, number>()
    for (let si = 0; si < sites.length; si++) {
      const s = sites[si]!
      siteIdx.set(`${s[0]},${s[1]},${s[2]},${s[3]}`, si)
    }
    const phiRe = new Float64Array(dimBlk)
    const phiIm = new Float64Array(dimBlk)
    for (let i = 0; i < dimBlk; i++) {
      phiRe[i] = Math.cos(i * 0.73 + 0.19)
      phiIm[i] = Math.sin(i * 1.17 - 0.31)
    }
    const psiRe = new Float64Array(sites.length * 4)
    const psiIm = new Float64Array(sites.length * 4)
    for (let si = 0; si < sites.length; si++) {
      const [x0, x1, x2, x3] = sites[si]!
      const ph = cCis(k2 * x2 + k3 * x3)
      const bx = x0 * l + x1
      for (let s = 0; s < 4; s++) {
        const v = cMul(cNew(phiRe[bx * 4 + s]!, phiIm[bx * 4 + s]!), ph)
        psiRe[si * 4 + s] = v.re
        psiIm[si * 4 + s] = v.im
      }
    }
    let err2 = 0
    const bRe = blkMatsRe[blkIdx]!
    const bIm = blkMatsIm[blkIdx]!
    for (let si = 0; si < sites.length; si++) {
      const [x0, x1, x2, x3] = sites[si]!
      const bx = x0 * l + x1
      const ph = cCis(k2 * x2 + k3 * x3)
      let diagW = 0
      for (let ri = 0; ri < 24; ri++) diagW += wilsonW[bx]![ri]!
      const diagVal = diagW / 12 - m0
      for (let r = 0; r < 4; r++) {
        const g5 = gam5Diag[r]!
        let ofRe = psiRe[si * 4 + r]! * g5 * diagVal
        let ofIm = psiIm[si * 4 + r]! * g5 * diagVal
        for (let ri = 0; ri < 24; ri++) {
          const e = roots[ri]!
          const yi = siteIdx.get(
            `${remEuclid(x0 + e[0], l)},${remEuclid(x1 + e[1], l)},${remEuclid(x2 + e[2], l)},${remEuclid(x3 + e[3], l)}`,
          )!
          const wWil = wilsonW[bx]![ri]!
          const dBlk = diracBlks[bx]![ri]!
          const om = omegas[bx]![ri]!
          for (let c = 0; c < 4; c++) {
            const idx4 = r * 4 + c
            const hr = (dBlk.re[idx4]! / 24 - (om.re[idx4]! * wWil) / 12) * g5
            const hi = (dBlk.im[idx4]! / 24 - (om.im[idx4]! * wWil) / 12) * g5
            const pvr = psiRe[yi * 4 + c]!
            const pvi = psiIm[yi * 4 + c]!
            ofRe += hr * pvr - hi * pvi
            ofIm += hr * pvi + hi * pvr
          }
        }
        const row = bx * 4 + r
        let obRe = 0
        let obIm = 0
        for (let col = 0; col < dimBlk; col++) {
          const mr = bRe[row * dimBlk + col]!
          const mi = bIm[row * dimBlk + col]!
          const vr = phiRe[col]!
          const vi = phiIm[col]!
          obRe += mr * vr - mi * vi
          obIm += mr * vi + mi * vr
        }
        const obP = cMul(cNew(obRe, obIm), ph)
        const dr = ofRe - obP.re
        const di = ofIm - obP.im
        err2 += dr * dr + di * di
      }
    }
    blockEquivErr = Math.sqrt(err2)
  }

  return {
    intR,
    intR2,
    intC2,
    maxDetErr,
    maxUnitErr,
    maxPlaqNorm,
    maxNonAbelianComm,
    maxHermErr,
    blockEquivErr,
    maxGwErr,
    minHwEig,
    hkTrace,
  }
}

export function evalNonconformalRow(
  family: NonConformalMode,
  l: number,
  eps: number,
  m0: number,
  tHk: number,
  checkEquiv: boolean,
  opts?: { readonly spinScale?: number; readonly gwSgnScale?: number },
): NonConformalRow {
  const spinScale = opts?.spinScale ?? 1.0
  const s1 = evalNonconformalD4OverlapSingle(
    l,
    family,
    eps,
    m0,
    tHk,
    checkEquiv,
    spinScale,
    true,
    opts,
  )
  const hkNoSpin =
    Math.abs(eps) < 1e-15 || spinScale === 0
      ? s1.hkTrace
      : evalNonconformalD4OverlapSingle(l, family, eps, m0, tHk, false, 0, false, opts).hkTrace
  return {
    family,
    eps,
    intSqrtGR: s1.intR,
    intSqrtGR2: s1.intR2,
    intSqrtGC2: s1.intC2,
    r2OverC2Ratio: s1.intC2 > 1e-30 ? s1.intR2 / s1.intC2 : 0,
    maxDetGErr: s1.maxDetErr,
    maxLinkUnitarityErr: s1.maxUnitErr,
    maxPlaquetteHolonomyNorm: s1.maxPlaqNorm,
    maxNonAbelianCommutator: s1.maxNonAbelianComm,
    maxHwHermiticityErr: s1.maxHermErr,
    blockEquivErr: s1.blockEquivErr,
    maxGwErr: s1.maxGwErr,
    minHwAbsEig: s1.minHwEig,
    hkTrace: s1.hkTrace,
    hkTraceNoSpin: hkNoSpin,
    deltaHkTrace: 0,
    deltaSpinHkTrace: s1.hkTrace - hkNoSpin,
  }
}

function ols2VarZeroIntercept(
  xr: readonly number[],
  xw: readonly number[],
  y: readonly number[],
): { cR: number; cW: number; r2: number } {
  let sRR = 0
  let sRW = 0
  let sWW = 0
  let sRY = 0
  let sWY = 0
  let sumY = 0
  for (let i = 0; i < y.length; i++) {
    sRR += xr[i]! * xr[i]!
    sRW += xr[i]! * xw[i]!
    sWW += xw[i]! * xw[i]!
    sRY += xr[i]! * y[i]!
    sWY += xw[i]! * y[i]!
    sumY += y[i]!
  }
  const det = sRR * sWW - sRW * sRW
  const cR = (sWW * sRY - sRW * sWY) / det
  const cW = (-sRW * sRY + sRR * sWY) / det
  const meanY = sumY / y.length
  let ssRes = 0
  let ssTot = 0
  for (let i = 0; i < y.length; i++) {
    const pred = cR * xr[i]! + cW * xw[i]!
    ssRes += (y[i]! - pred) ** 2
    ssTot += (y[i]! - meanY) ** 2
  }
  return { cR, cW, r2: 1 - ssRes / Math.max(1e-30, ssTot) }
}

function ols3VarZeroIntercept(
  x0: readonly number[],
  x1: readonly number[],
  x2: readonly number[],
  y: readonly number[],
): { c0: number; c1: number; c2: number; r2: number } {
  const xs = [x0, x1, x2]
  const aug: Float64Array[] = [new Float64Array(4), new Float64Array(4), new Float64Array(4)]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let s = 0
      for (let i = 0; i < y.length; i++) s += xs[r]![i]! * xs[c]![i]!
      aug[r]![c] = s
    }
    let sy = 0
    for (let i = 0; i < y.length; i++) sy += xs[r]![i]! * y[i]!
    aug[r]![3] = sy
  }
  for (let col = 0; col < 3; col++) {
    let piv = col
    for (let r = col + 1; r < 3; r++) {
      if (Math.abs(aug[r]![col]!) > Math.abs(aug[piv]![col]!)) piv = r
    }
    const tmp = aug[col]!
    aug[col] = aug[piv]!
    aug[piv] = tmp
    const d = aug[col]![col]!
    for (let r = col + 1; r < 3; r++) {
      const fac = aug[r]![col]! / d
      for (let c = col; c < 4; c++) aug[r]![c] = aug[r]![c]! - fac * aug[col]![c]!
    }
  }
  const coeff = [0, 0, 0]
  for (let r = 2; r >= 0; r--) {
    let s = aug[r]![3]!
    for (let c = r + 1; c < 3; c++) s -= aug[r]![c]! * coeff[c]!
    coeff[r] = s / aug[r]![r]!
  }
  let sumY = 0
  for (let i = 0; i < y.length; i++) sumY += y[i]!
  const meanY = sumY / y.length
  let ssRes = 0
  let ssTot = 0
  for (let i = 0; i < y.length; i++) {
    const pred = coeff[0]! * x0[i]! + coeff[1]! * x1[i]! + coeff[2]! * x2[i]!
    ssRes += (y[i]! - pred) ** 2
    ssTot += (y[i]! - meanY) ** 2
  }
  return { c0: coeff[0]!, c1: coeff[1]!, c2: coeff[2]!, r2: 1 - ssRes / Math.max(1e-30, ssTot) }
}

export function runPart3NonconformalOverlap(isSmoke: boolean): Part3NonConformalOverlapReport {
  const l = 4
  const m0 = 1.0
  const tHk = 0.65
  const epsLadderK10 = isSmoke ? [0.0, 0.03, 0.06, 0.08] : [0.0, 0.02, 0.04, 0.06, 0.08]
  const epsLadderNz = isSmoke ? [0.03, 0.06, 0.08] : [0.02, 0.04, 0.06, 0.08]

  const k10Raw = epsLadderK10.map((ep, idx) =>
    evalNonconformalRow('unimodular_shear_k10', l, ep, m0, tHk, idx === epsLadderK10.length - 1),
  )
  const flatHk = k10Raw[0]!.hkTrace
  const unimodularK10Rows: NonConformalRow[] = k10Raw.map((r) => ({
    ...r,
    deltaHkTrace: r.hkTrace - flatHk,
  }))
  const unimodularK11Rows: NonConformalRow[] = epsLadderNz.map((ep, idx) => {
    const r = evalNonconformalRow('unimodular_shear_k11', l, ep, m0, tHk, idx === epsLadderNz.length - 1)
    return { ...r, deltaHkTrace: r.hkTrace - flatHk }
  })
  const conformalRicciRows: NonConformalRow[] = epsLadderNz.map((ep, idx) => {
    const r = evalNonconformalRow('conformal_ricci_zero_weyl', l, ep, m0, tHk, idx === epsLadderNz.length - 1)
    return { ...r, deltaHkTrace: r.hkTrace - flatHk }
  })

  const hkPos04 = evalNonconformalD4OverlapSingle(l, 'unimodular_shear_k11', 0.04, m0, tHk, false, 1.0, false).hkTrace
  const hkNeg04 = evalNonconformalD4OverlapSingle(l, 'unimodular_shear_k11', -0.04, m0, tHk, false, 1.0, false).hkTrace
  const unimodularLinearHSlope = (hkPos04 - hkNeg04) / 0.08

  const uniRows = [...unimodularK10Rows, ...unimodularK11Rows]
  let unimodularMaxDetGErr = 0
  let unimodularMaxR2OverC2 = 0
  for (const r of uniRows) {
    if (r.maxDetGErr > unimodularMaxDetGErr) unimodularMaxDetGErr = r.maxDetGErr
    if (r.r2OverC2Ratio > unimodularMaxR2OverC2) unimodularMaxR2OverC2 = r.r2OverC2Ratio
  }

  const k10Ref = unimodularK10Rows[1]!
  const k11Ref = unimodularK11Rows[0]!
  const ratioK10 = k10Ref.intSqrtGC2 / Math.max(1e-30, Math.abs(k10Ref.intSqrtGR))
  const ratioK11 = k11Ref.intSqrtGC2 / Math.max(1e-30, Math.abs(k11Ref.intSqrtGR))
  const k11OverK10C2PerRRatio = ratioK11 / Math.max(1e-30, ratioK10)

  const uniFit = ols2VarZeroIntercept(
    uniRows.map((r) => r.intSqrtGR),
    uniRows.map((r) => r.intSqrtGC2),
    uniRows.map((r) => r.deltaHkTrace),
  )
  const uniSpinFit = ols2VarZeroIntercept(
    uniRows.map((r) => r.intSqrtGR),
    uniRows.map((r) => r.intSqrtGC2),
    uniRows.map((r) => r.deltaSpinHkTrace),
  )

  const topK10 = unimodularK10Rows[unimodularK10Rows.length - 1]!
  const topK11 = unimodularK11Rows[unimodularK11Rows.length - 1]!
  const spinContributionFractionK10 =
    Math.abs(topK10.deltaSpinHkTrace) / Math.max(1e-30, Math.abs(topK10.deltaHkTrace))
  const spinContributionFractionK11 =
    Math.abs(topK11.deltaSpinHkTrace) / Math.max(1e-30, Math.abs(topK11.deltaHkTrace))

  const confFit = olsFit(
    [0, ...conformalRicciRows.map((r) => r.intSqrtGR)],
    [0, ...conformalRicciRows.map((r) => r.deltaHkTrace)],
  )

  const allRows = [...uniRows, ...conformalRicciRows]
  const j3Fit = ols3VarZeroIntercept(
    allRows.map((r) => r.intSqrtGR),
    allRows.map((r) => r.intSqrtGR2),
    allRows.map((r) => r.intSqrtGC2),
    allRows.map((r) => r.deltaHkTrace),
  )
  const j3SpinFit = ols3VarZeroIntercept(
    allRows.map((r) => r.intSqrtGR),
    allRows.map((r) => r.intSqrtGR2),
    allRows.map((r) => r.intSqrtGC2),
    allRows.map((r) => r.deltaSpinHkTrace),
  )
  const jointVsUniCWRelDiff = Math.abs(j3Fit.c2 - uniFit.cW) / Math.max(1e-30, Math.abs(uniFit.cW))

  return {
    l,
    nSites: (l * l * l * l) / 2,
    hilbertDim: 2 * l * l * l * l,
    m0,
    tHk,
    unimodularK10Rows,
    unimodularK11Rows,
    conformalRicciRows,
    unimodularMaxDetGErr,
    unimodularMaxR2OverC2,
    k11OverK10C2PerRRatio,
    unimodularLinearHSlope,
    unimodularTwoModeCR: uniFit.cR,
    unimodularTwoModeCW: uniFit.cW,
    unimodularTwoModeR2: uniFit.r2,
    unimodularSpinTwoModeCR: uniSpinFit.cR,
    unimodularSpinTwoModeCW: uniSpinFit.cW,
    unimodularSpinTwoModeR2: uniSpinFit.r2,
    spinContributionFractionK10,
    spinContributionFractionK11,
    conformalRicciCR: confFit.slope,
    conformalRicciR2: confFit.r2,
    joint3invCR: j3Fit.c0,
    joint3invCR2: j3Fit.c1,
    joint3invCW: j3Fit.c2,
    joint3invR2: j3Fit.r2,
    joint3invSpinCR: j3SpinFit.c0,
    joint3invSpinCR2: j3SpinFit.c1,
    joint3invSpinCW: j3SpinFit.c2,
    joint3invSpinR2: j3SpinFit.r2,
    jointVsUniCWRelDiff,
  }
}

export interface Full24DEprlHyperboloidalScriAndNonConformalSuite {
  readonly mode: RunMode
  readonly elapsedMs: number
  readonly part1Full24dEprl: Part1Full24DEprlReport
  readonly part2HyperboloidalScri: Part2HyperboloidalScriReport
  readonly part3NonConformalOverlap: Part3NonConformalOverlapReport
}

export function runFull24dEprlHyperboloidalScriOverlapSuite(
  mode: RunMode,
): Full24DEprlHyperboloidalScriAndNonConformalSuite {
  const t0 = performance.now()
  const isSmoke = mode === 'smoke'
  const part1Full24dEprl = runPart1Full24dEprl(isSmoke)
  const part2HyperboloidalScri = runPart2HyperboloidalScri(isSmoke)
  const part3NonConformalOverlap = runPart3NonconformalOverlap(isSmoke)
  const elapsedMs = performance.now() - t0
  return {
    mode,
    elapsedMs,
    part1Full24dEprl,
    part2HyperboloidalScri,
    part3NonConformalOverlap,
  }
}
