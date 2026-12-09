// =================================================================================================
// UNQUENCHED DYNAMICAL-FERMION SU(2) x Spin(7) CHIRAL-MIRROR SYMMETRIC MASS GENERATION (SMG) ENGINE
// =================================================================================================
//
// Zero external dependencies, strict TypeScript (--strict --noUncheckedIndexedAccess),
// strictly deterministic (zero unseeded host randomness), using a bit-exact 64-bit SplitMix64 trajectory stream
// with Box-Muller Gaussian momentum refreshment mirroring code/compute/physics/unquenched-spin7-smg-rust.
//
// Implements independent TypeScript verification of:
//   1. Exact Cl(0, 7) octonion Clifford matrices Gamma_1..Gamma_7 and S^7 Yukawa orthogonality.
//   2. Exact SU(2) quaternion links, staggered Dirac-Yukawa operator M(U, phi) on 4x4 and 2x2x2,
//      exact even-odd Schur complement log det M and block inverse M^{-1}, and full dense LU check.
//   3. Exact Kramers determinant reality & positivity, Parlett-Reid skew-symmetric Pfaffian,
//      and U(2) + complex chemical potential sign-problem negative control.
//   4. Exact analytic gauge & S^7 rotor fermion forces (finite-difference verified) and symplectic
//      Velocity-Verlet leapfrog trajectory + exact time-reversibility.
//   5. Exact 28/28 Majorana bilinear condensates, chi_28, sigma_min(M), Luttinger-zero Re G_1(0),
//      exact determinant reweighting, and Golterman-Shamir symmetry-breaking controls.
//   6. Live perturbation hooks for 10/10 perturbed-computation negative-control mutants.
// =================================================================================================

const PI = Math.PI
const MASK64 = (1n << 64n) - 1n

// =================================================================================================
// 1. BIT-EXACT 64-BIT SPLITMIX64 STREAM & COMPLEX / QUATERNION / OCTONION KERNELS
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

const QUAT_ID: Quat = { a0: 1, a1: 0, a2: 0, a3: 0 }

function qNormalize(q: Quat): Quat {
  const n = Math.sqrt(q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3)
  return { a0: q.a0 / n, a1: q.a1 / n, a2: q.a2 / n, a3: q.a3 / n }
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

type Mat2 = readonly [readonly [C64, C64], readonly [C64, C64]]

function qToMat2(q: Quat): Mat2 {
  return [
    [{ re: q.a0, im: q.a3 }, { re: q.a2, im: q.a1 }],
    [{ re: -q.a2, im: q.a1 }, { re: q.a0, im: -q.a3 }],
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

function mat2Zero(): Mat2 {
  return [[C_ZERO, C_ZERO], [C_ZERO, C_ZERO]]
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

function dot8(a: Float64Array, b: Float64Array): number {
  let s = 0
  for (let i = 0; i < 8; i++) s += a[i]! * b[i]!
  return s
}

function sampleS7(rng: SplitMix64): Float64Array {
  const v = new Float64Array(8)
  let n2 = 0
  for (let i = 0; i < 8; i++) {
    const x = rng.nextNormal()
    v[i] = x
    n2 += x * x
  }
  const inv = 1.0 / Math.sqrt(n2)
  for (let i = 0; i < 8; i++) v[i] = v[i]! * inv
  return v
}

export function buildOctGammas(corruptGamma6Sign = false): readonly Float64Array[] {
  const entries: readonly (readonly (readonly [number, number])[])[] = [
    [[1, 0], [3, 2], [5, 4], [6, 7]],
    [[2, 0], [1, 3], [6, 4], [7, 5]],
    [[3, 0], [2, 1], [7, 4], [5, 6]],
    [[4, 0], [1, 5], [2, 6], [3, 7]],
    [[5, 0], [4, 1], [2, 7], [6, 3]],
    [[6, 0], [7, 1], [4, 2], [3, 5]],
    [[7, 0], [1, 6], [5, 2], [4, 3]],
  ]
  return entries.map((pairs, m) => {
    const mat = new Float64Array(64)
    for (const [i, j] of pairs) {
      const sign = corruptGamma6Sign && m === 5 && i === 7 && j === 1 ? -1.0 : 1.0
      mat[i * 8 + j] = sign
      mat[j * 8 + i] = -sign
    }
    return mat
  })
}

export interface OctonionAlgebraReport {
  readonly maxAntisymErr: number
  readonly maxCliffordErr: number
  readonly maxYukawaOrthErr: number
}

export function checkOctonionAlgebra(corruptGamma6Sign = false): OctonionAlgebraReport {
  const gammas = buildOctGammas(corruptGamma6Sign)
  let maxAntisymErr = 0
  let maxCliffordErr = 0
  for (let m = 0; m < 7; m++) {
    const gm = gammas[m]!
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        maxAntisymErr = Math.max(maxAntisymErr, Math.abs(gm[i * 8 + j]! + gm[j * 8 + i]!))
      }
    }
    for (let n = 0; n < 7; n++) {
      const gn = gammas[n]!
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          let s = 0
          for (let k = 0; k < 8; k++) {
            s += gm[i * 8 + k]! * gn[k * 8 + j]! + gn[i * 8 + k]! * gm[k * 8 + j]!
          }
          const exp = m === n && i === j ? -2.0 : 0.0
          maxCliffordErr = Math.max(maxCliffordErr, Math.abs(s - exp))
        }
      }
    }
  }
  const rng = new SplitMix64(0x7001n)
  const phi = sampleS7(rng)
  const y = buildSiteYukawa(phi, 1.0, 1.0, 0.0, gammas)
  let maxYukawaOrthErr = 0
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let s = 0
      for (let k = 0; k < 8; k++) s += y[k * 8 + i]! * y[k * 8 + j]!
      const exp = i === j ? 1.0 : 0.0
      maxYukawaOrthErr = Math.max(maxYukawaOrthErr, Math.abs(s - exp))
    }
  }
  return { maxAntisymErr, maxCliffordErr, maxYukawaOrthErr }
}

function buildSiteYukawa(
  phi: Float64Array,
  epsX: number,
  gSmg: number,
  mBreak: number,
  gammas: readonly Float64Array[],
): Float64Array {
  const a = new Float64Array(64)
  for (let i = 0; i < 8; i++) a[i * 8 + i] = gSmg * phi[0]!
  for (let m = 0; m < 7; m++) {
    let coeff = gSmg * epsX * phi[m + 1]!
    if (m === 0) coeff += mBreak * epsX
    if (coeff === 0) continue
    const gm = gammas[m]!
    for (let idx = 0; idx < 64; idx++) a[idx] = a[idx]! + coeff * gm[idx]!
  }
  return a
}

function invertReal8x8(a: Float64Array): { readonly inv: Float64Array; readonly logAbs: number } {
  const m = new Float64Array(a)
  const inv = new Float64Array(64)
  for (let i = 0; i < 8; i++) inv[i * 8 + i] = 1.0
  let logAbs = 0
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
        const t1 = m[col * 8 + j]!
        m[col * 8 + j] = m[piv * 8 + j]!
        m[piv * 8 + j] = t1
        const t2 = inv[col * 8 + j]!
        inv[col * 8 + j] = inv[piv * 8 + j]!
        inv[piv * 8 + j] = t2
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

// =================================================================================================
// 2. COMPLEX LU, INVERSE, AND PARLETT-REID SKEW-SYMMETRIC PFAFFIAN
// =================================================================================================

interface ComplexLu {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
  readonly piv: Int32Array
  readonly logAbsDet: number
  readonly phase: number
}

function wrapPhase(p: number): number {
  const twoPi = 2.0 * PI
  return (((p + PI) % twoPi) + twoPi) % twoPi - PI
}

function complexLu(n: number, matRe: Float64Array, matIm: Float64Array): ComplexLu {
  const re = new Float64Array(matRe)
  const im = new Float64Array(matIm)
  const piv = new Int32Array(n)
  for (let i = 0; i < n; i++) piv[i] = i
  let swaps = 0

  for (let k = 0; k < n; k++) {
    let bestR = k
    let bestV = re[k * n + k]! * re[k * n + k]! + im[k * n + k]! * im[k * n + k]!
    for (let r = k + 1; r < n; r++) {
      const idx = r * n + k
      const v = re[idx]! * re[idx]! + im[idx]! * im[idx]!
      if (v > bestV) {
        bestV = v
        bestR = r
      }
    }
    if (bestV <= 1e-28) throw new Error(`Near-singular matrix in complexLu (n=${n}, k=${k})`)
    if (bestR !== k) {
      const tp = piv[k]!
      piv[k] = piv[bestR]!
      piv[bestR] = tp
      swaps++
      const rk = k * n
      const rb = bestR * n
      for (let c = 0; c < n; c++) {
        const tr = re[rk + c]!
        re[rk + c] = re[rb + c]!
        re[rb + c] = tr
        const ti = im[rk + c]!
        im[rk + c] = im[rb + c]!
        im[rb + c] = ti
      }
    }
    const pr = re[k * n + k]!
    const pi = im[k * n + k]!
    const pInv = 1.0 / (pr * pr + pi * pi)
    const kRow = k * n
    for (let r = k + 1; r < n; r++) {
      const rRow = r * n
      const xr = re[rRow + k]!
      const xi = im[rRow + k]!
      const lr = (xr * pr + xi * pi) * pInv
      const li = (xi * pr - xr * pi) * pInv
      re[rRow + k] = lr
      im[rRow + k] = li
      if (lr === 0 && li === 0) continue
      for (let c = k + 1; c < n; c++) {
        const ur = re[kRow + c]!
        const ui = im[kRow + c]!
        re[rRow + c] = re[rRow + c]! - (lr * ur - li * ui)
        im[rRow + c] = im[rRow + c]! - (lr * ui + li * ur)
      }
    }
  }

  let logAbsDet = 0
  let phase = swaps % 2 === 1 ? PI : 0
  for (let k = 0; k < n; k++) {
    const dr = re[k * n + k]!
    const di = im[k * n + k]!
    logAbsDet += Math.log(Math.hypot(dr, di))
    phase += Math.atan2(di, dr)
  }
  return { n, re, im, piv, logAbsDet, phase: wrapPhase(phase) }
}

function complexLuInverse(lu: ComplexLu): { readonly re: Float64Array; readonly im: Float64Array } {
  const n = lu.n
  const invRe = new Float64Array(n * n)
  const invIm = new Float64Array(n * n)
  const rhsRe = new Float64Array(n)
  const rhsIm = new Float64Array(n)
  const dRe = new Float64Array(n)
  const dIm = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const ur = lu.re[i * n + i]!
    const ui = lu.im[i * n + i]!
    const d2 = ur * ur + ui * ui
    dRe[i] = ur / d2
    dIm[i] = -ui / d2
  }
  for (let col = 0; col < n; col++) {
    for (let i = 0; i < n; i++) {
      rhsRe[i] = lu.piv[i]! === col ? 1.0 : 0.0
      rhsIm[i] = 0.0
    }
    for (let i = 0; i < n; i++) {
      const row = i * n
      let sr = rhsRe[i]!
      let si = rhsIm[i]!
      for (let j = 0; j < i; j++) {
        const lr = lu.re[row + j]!
        const li = lu.im[row + j]!
        const yr = rhsRe[j]!
        const yi = rhsIm[j]!
        sr -= lr * yr - li * yi
        si -= lr * yi + li * yr
      }
      rhsRe[i] = sr
      rhsIm[i] = si
    }
    for (let i = n - 1; i >= 0; i--) {
      const row = i * n
      let sr = rhsRe[i]!
      let si = rhsIm[i]!
      for (let j = i + 1; j < n; j++) {
        const ur = lu.re[row + j]!
        const ui = lu.im[row + j]!
        const xr = rhsRe[j]!
        const xi = rhsIm[j]!
        sr -= ur * xr - ui * xi
        si -= ur * xi + ui * xr
      }
      const dr = dRe[i]!
      const di = dIm[i]!
      const xr = sr * dr - si * di
      const xi = sr * di + si * dr
      rhsRe[i] = xr
      rhsIm[i] = xi
      invRe[i * n + col] = xr
      invIm[i * n + col] = xi
    }
  }
  return { re: invRe, im: invIm }
}

function pfaffianLogComplex(
  n: number,
  matRe: Float64Array,
  matIm: Float64Array,
): { readonly logAbs: number; readonly phase: number } {
  const re = new Float64Array(matRe)
  const im = new Float64Array(matIm)
  let logAbs = 0
  let phase = 0
  for (let i = 0; i < n; i += 2) {
    let kp = i + 1
    let maxV = 0
    for (let r = i + 1; r < n; r++) {
      const idx = r * n + i
      const v = re[idx]! * re[idx]! + im[idx]! * im[idx]!
      if (v > maxV) {
        maxV = v
        kp = r
      }
    }
    if (maxV < 1e-30) return { logAbs: -Infinity, phase: 0 }
    if (kp !== i + 1) {
      const r1 = i + 1
      for (let c = 0; c < n; c++) {
        const tr = re[r1 * n + c]!
        re[r1 * n + c] = re[kp * n + c]!
        re[kp * n + c] = tr
        const ti = im[r1 * n + c]!
        im[r1 * n + c] = im[kp * n + c]!
        im[kp * n + c] = ti
      }
      for (let r = 0; r < n; r++) {
        const tr = re[r * n + r1]!
        re[r * n + r1] = re[r * n + kp]!
        re[r * n + kp] = tr
        const ti = im[r * n + r1]!
        im[r * n + r1] = im[r * n + kp]!
        im[r * n + kp] = ti
      }
      phase += PI
    }
    const piv: C64 = { re: re[i * n + (i + 1)]!, im: im[i * n + (i + 1)]! }
    logAbs += Math.log(Math.hypot(piv.re, piv.im))
    phase += Math.atan2(piv.im, piv.re)
    if (i + 2 < n) {
      const vr = new Float64Array(n)
      const vi = new Float64Array(n)
      for (let j = i + 2; j < n; j++) {
        const q = cDiv({ re: re[i * n + j]!, im: im[i * n + j]! }, piv)
        vr[j] = q.re
        vi[j] = q.im
      }
      const rowIp1 = (i + 1) * n
      for (let j = i + 2; j < n; j++) {
        const vj: C64 = { re: vr[j]!, im: vi[j]! }
        const aIp1J: C64 = { re: re[rowIp1 + j]!, im: im[rowIp1 + j]! }
        for (let k = j + 1; k < n; k++) {
          const vk: C64 = { re: vr[k]!, im: vi[k]! }
          const aIp1K: C64 = { re: re[rowIp1 + k]!, im: im[rowIp1 + k]! }
          const delta = cSub(cMul(aIp1J, vk), cMul(vj, aIp1K))
          re[j * n + k] = re[j * n + k]! + delta.re
          im[j * n + k] = im[j * n + k]! + delta.im
          re[k * n + j] = re[k * n + j]! - delta.re
          im[k * n + j] = im[k * n + j]! - delta.im
        }
      }
    }
  }
  return { logAbs, phase: wrapPhase(phase) }
}

// =================================================================================================
// 3. LATTICE GEOMETRY, FERMION SOLVER, HMC FORCES & PARITY BENCHMARK
// =================================================================================================

interface LatticeGeom {
  readonly dims: readonly number[]
  readonly ndim: number
  readonly vol: number
  readonly halfVol: number
  readonly coords: readonly (readonly number[])[]
  readonly fwd: readonly (readonly number[])[]
  readonly bwd: readonly (readonly number[])[]
  readonly linkSign: readonly (readonly number[])[]
  readonly eps: readonly number[]
  readonly evenSites: readonly number[]
  readonly oddSites: readonly number[]
  readonly halfIdx: readonly number[]
  readonly nPlaquettes: number
}

function buildGeom(dims: readonly number[]): LatticeGeom {
  const ndim = dims.length
  const vol = dims.reduce((a, b) => a * b, 1)
  const strides = new Array<number>(ndim).fill(1)
  for (let d = ndim - 2; d >= 0; d--) strides[d] = strides[d + 1]! * dims[d + 1]!
  const coords: number[][] = []
  const eps: number[] = []
  const evenSites: number[] = []
  const oddSites: number[] = []
  const halfIdx = new Array<number>(vol).fill(0)
  for (let x = 0; x < vol; x++) {
    let rem = x
    const c = new Array<number>(ndim).fill(0)
    let sumC = 0
    for (let d = 0; d < ndim; d++) {
      c[d] = Math.floor(rem / strides[d]!)
      rem %= strides[d]!
      sumC += c[d]!
    }
    coords.push(c)
    if (sumC % 2 === 0) {
      eps.push(1.0)
      halfIdx[x] = evenSites.length
      evenSites.push(x)
    } else {
      eps.push(-1.0)
      halfIdx[x] = oddSites.length
      oddSites.push(x)
    }
  }
  const fwd: number[][] = []
  const bwd: number[][] = []
  const linkSign: number[][] = []
  for (let x = 0; x < vol; x++) {
    const cx = coords[x]!
    const fRow: number[] = []
    const bRow: number[] = []
    const sRow: number[] = []
    for (let mu = 0; mu < ndim; mu++) {
      let idxF = 0
      let idxB = 0
      for (let d = 0; d < ndim; d++) {
        const cf = d === mu ? (cx[d]! + 1) % dims[d]! : cx[d]!
        const cb = d === mu ? (cx[d]! + dims[d]! - 1) % dims[d]! : cx[d]!
        idxF += cf * strides[d]!
        idxB += cb * strides[d]!
      }
      fRow.push(idxF)
      bRow.push(idxB)
      let prev = 0
      for (let nu = 0; nu < mu; nu++) prev += cx[nu]!
      const eta = prev % 2 === 0 ? 1.0 : -1.0
      const bc = mu === 0 && cx[0]! + 1 === dims[0]! ? -1.0 : 1.0
      sRow.push(eta * bc)
    }
    fwd.push(fRow)
    bwd.push(bRow)
    linkSign.push(sRow)
  }
  const nPlanes = (ndim * (ndim - 1)) / 2
  return {
    dims,
    ndim,
    vol,
    halfVol: vol / 2,
    coords,
    fwd,
    bwd,
    linkSign,
    eps,
    evenSites,
    oddSites,
    halfIdx,
    nPlaquettes: vol * nPlanes,
  }
}

interface FieldConfig {
  links: Quat[]
  rotors: Float64Array[]
}

function cloneConfig(cfg: FieldConfig): FieldConfig {
  return {
    links: cfg.links.map((q) => ({ ...q })),
    rotors: cfg.rotors.map((r) => new Float64Array(r)),
  }
}

function sampleConfig(geom: LatticeGeom, rng: SplitMix64): FieldConfig {
  const links: Quat[] = []
  for (let i = 0; i < geom.vol * geom.ndim; i++) links.push(qSample(rng))
  const rotors: Float64Array[] = []
  for (let x = 0; x < geom.vol; x++) rotors.push(sampleS7(rng))
  return { links, rotors }
}

function coldAlignedConfig(geom: LatticeGeom, axis = 1): FieldConfig {
  const links: Quat[] = []
  for (let i = 0; i < geom.vol * geom.ndim; i++) links.push(QUAT_ID)
  const rotors: Float64Array[] = []
  for (let x = 0; x < geom.vol; x++) {
    const r = new Float64Array(8)
    r[axis] = 1.0
    rotors.push(r)
  }
  return { links, rotors }
}

function avgPlaquette(geom: LatticeGeom, cfg: FieldConfig): number {
  let sum = 0
  for (let x = 0; x < geom.vol; x++) {
    for (let mu = 0; mu < geom.ndim; mu++) {
      const xMu = geom.fwd[x]![mu]!
      const u1 = cfg.links[x * geom.ndim + mu]!
      for (let nu = mu + 1; nu < geom.ndim; nu++) {
        const xNu = geom.fwd[x]![nu]!
        const u2 = cfg.links[xMu * geom.ndim + nu]!
        const u3 = qConj(cfg.links[xNu * geom.ndim + mu]!)
        const u4 = qConj(cfg.links[x * geom.ndim + nu]!)
        sum += qMul(qMul(qMul(u1, u2), u3), u4).a0
      }
    }
  }
  return sum / geom.nPlaquettes
}

function avgRotorNn(geom: LatticeGeom, cfg: FieldConfig): number {
  let sum = 0
  for (let x = 0; x < geom.vol; x++) {
    const rx = cfg.rotors[x]!
    for (let mu = 0; mu < geom.ndim; mu++) {
      sum += dot8(rx, cfg.rotors[geom.fwd[x]![mu]!]!)
    }
  }
  return sum / (geom.vol * geom.ndim)
}

interface CouplingEntry {
  o: number
  kEo: Mat2
  kOe: Mat2
}

function buildEvenOddCouplings(geom: LatticeGeom, cfg: FieldConfig): CouplingEntry[][] {
  const out: CouplingEntry[][] = []
  for (let e = 0; e < geom.halfVol; e++) {
    const xe = geom.evenSites[e]!
    const list: CouplingEntry[] = []
    for (let mu = 0; mu < geom.ndim; mu++) {
      const yf = geom.fwd[xe]![mu]!
      const of = geom.halfIdx[yf]!
      const sf = 0.5 * geom.linkSign[xe]![mu]!
      const uf = cfg.links[xe * geom.ndim + mu]!
      const kEoF = mat2Scale(qToMat2(uf), sf)
      const kOeF = mat2Scale(qToMat2(qConj(uf)), -sf)
      const slotF = list.find((s) => s.o === of)
      if (slotF) {
        slotF.kEo = mat2Add(slotF.kEo, kEoF)
        slotF.kOe = mat2Add(slotF.kOe, kOeF)
      } else {
        list.push({ o: of, kEo: kEoF, kOe: kOeF })
      }
      const yb = geom.bwd[xe]![mu]!
      const ob = geom.halfIdx[yb]!
      const sb = 0.5 * geom.linkSign[yb]![mu]!
      const ub = cfg.links[yb * geom.ndim + mu]!
      const kEoB = mat2Scale(qToMat2(qConj(ub)), -sb)
      const kOeB = mat2Scale(qToMat2(ub), sb)
      const slotB = list.find((s) => s.o === ob)
      if (slotB) {
        slotB.kEo = mat2Add(slotB.kEo, kEoB)
        slotB.kOe = mat2Add(slotB.kOe, kOeB)
      } else {
        list.push({ o: ob, kEo: kEoB, kOe: kOeB })
      }
    }
    out.push(list)
  }
  return out
}

interface FermionSolveOpts {
  readonly flipSchurSign?: boolean
  readonly flipGaugeForceSign?: boolean
  readonly flipRotorForceSign?: boolean
}

interface FermionSolveResult {
  readonly logDetRe: number
  readonly phase: number
  readonly fullInvRe: Float64Array
  readonly fullInvIm: Float64Array
  readonly forceU: Float64Array[]
  readonly forcePhi: Float64Array[]
}

function solveFermion(
  geom: LatticeGeom,
  cfg: FieldConfig,
  gSmg: number,
  mBreak: number,
  gammas: readonly Float64Array[],
  needForces: boolean,
  needFullInv: boolean,
  opts: FermionSolveOpts = {},
): FermionSolveResult {
  const hv = geom.halfVol
  const couplings = buildEvenOddCouplings(geom, cfg)
  const aEvenInv: Float64Array[] = []
  let logDetEe = 0

  for (let e = 0; e < hv; e++) {
    const xe = geom.evenSites[e]!
    if (mBreak === 0) {
      const ae = buildSiteYukawa(cfg.rotors[xe]!, 1.0, gSmg, 0.0, gammas)
      const invG2 = 1.0 / (gSmg * gSmg)
      const inv = new Float64Array(64)
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) inv[i * 8 + j] = ae[j * 8 + i]! * invG2
      }
      aEvenInv.push(inv)
      logDetEe += 16.0 * Math.log(Math.abs(gSmg))
    } else {
      const ae = buildSiteYukawa(cfg.rotors[xe]!, 1.0, gSmg, mBreak, gammas)
      const { inv, logAbs } = invertReal8x8(ae)
      aEvenInv.push(inv)
      logDetEe += 2.0 * logAbs
    }
  }

  const nS = 16 * hv
  const sRe = new Float64Array(nS * nS)
  const sIm = new Float64Array(nS * nS)
  for (let o = 0; o < hv; o++) {
    const yo = geom.oddSites[o]!
    const ao = buildSiteYukawa(cfg.rotors[yo]!, -1.0, gSmg, mBreak, gammas)
    const base = o * 16
    for (let c = 0; c < 2; c++) {
      for (let i = 0; i < 8; i++) {
        const row = (base + c * 8 + i) * nS + (base + c * 8)
        for (let j = 0; j < 8; j++) sRe[row + j] = sRe[row + j]! + ao[i * 8 + j]!
      }
    }
  }

  const schurSign = opts.flipSchurSign ? 1.0 : -1.0
  for (let e = 0; e < hv; e++) {
    const invE = aEvenInv[e]!
    const nbrs = couplings[e]!
    for (const n1 of nbrs) {
      const b1 = n1.o * 16
      for (const n2 of nbrs) {
        const b2 = n2.o * 16
        const prod = mat2Mul(n1.kOe, n2.kEo)
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const p = prod[c1]![c2]!
            if (p.re === 0 && p.im === 0) continue
            for (let i = 0; i < 8; i++) {
              const rowOff = (b1 + c1 * 8 + i) * nS + (b2 + c2 * 8)
              for (let j = 0; j < 8; j++) {
                const aij = invE[i * 8 + j]!
                if (aij !== 0) {
                  sRe[rowOff + j] = sRe[rowOff + j]! + schurSign * p.re * aij
                  sIm[rowOff + j] = sIm[rowOff + j]! + schurSign * p.im * aij
                }
              }
            }
          }
        }
      }
    }
  }

  const lu = complexLu(nS, sRe, sIm)
  const logDetRe = logDetEe + lu.logAbsDet
  const phase = lu.phase
  if (!needForces && !needFullInv) {
    return {
      logDetRe,
      phase,
      fullInvRe: new Float64Array(0),
      fullInvIm: new Float64Array(0),
      forceU: [],
      forcePhi: [],
    }
  }

  const { re: sinvRe, im: sinvIm } = complexLuInverse(lu)

  const computeGeoBlock = (e: number, o: number): { re: Float64Array; im: Float64Array } => {
    const re = new Float64Array(256)
    const im = new Float64Array(256)
    const invE = aEvenInv[e]!
    const colBase = o * 16
    for (const nb of couplings[e]!) {
      const rowBase = nb.o * 16
      for (let c1 = 0; c1 < 2; c1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          const kc = nb.kEo[c1]![c2]!
          if (kc.re === 0 && kc.im === 0) continue
          for (let i = 0; i < 8; i++) {
            const rOut = (c1 * 8 + i) * 16
            for (let kf = 0; kf < 8; kf++) {
              const aik = invE[i * 8 + kf]!
              if (aik === 0) continue
              const cr = -kc.re * aik
              const ci = -kc.im * aik
              const sRow = (rowBase + c2 * 8 + kf) * nS + colBase
              for (let cj = 0; cj < 16; cj++) {
                const svr = sinvRe[sRow + cj]!
                const svi = sinvIm[sRow + cj]!
                re[rOut + cj] = re[rOut + cj]! + (cr * svr - ci * svi)
                im[rOut + cj] = im[rOut + cj]! + (cr * svi + ci * svr)
              }
            }
          }
        }
      }
    }
    return { re, im }
  }

  const computeGoeBlock = (o: number, e: number): { re: Float64Array; im: Float64Array } => {
    const re = new Float64Array(256)
    const im = new Float64Array(256)
    const invE = aEvenInv[e]!
    const rowBase = o * 16
    for (const nb of couplings[e]!) {
      const colBase = nb.o * 16
      for (let rOut = 0; rOut < 16; rOut++) {
        const sRow = (rowBase + rOut) * nS + colBase
        const dst = rOut * 16
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const kc = nb.kOe[c1]![c2]!
            if (kc.re === 0 && kc.im === 0) continue
            for (let kf = 0; kf < 8; kf++) {
              const svr = sinvRe[sRow + c1 * 8 + kf]!
              const svi = sinvIm[sRow + c1 * 8 + kf]!
              const cr = -(svr * kc.re - svi * kc.im)
              const ci = -(svr * kc.im + svi * kc.re)
              for (let j = 0; j < 8; j++) {
                const akj = invE[kf * 8 + j]!
                if (akj !== 0) {
                  re[dst + c2 * 8 + j] = re[dst + c2 * 8 + j]! + cr * akj
                  im[dst + c2 * 8 + j] = im[dst + c2 * 8 + j]! + ci * akj
                }
              }
            }
          }
        }
      }
    }
    return { re, im }
  }

  const computeGeeBlock = (e1: number, e2: number): { re: Float64Array; im: Float64Array } => {
    const re = new Float64Array(256)
    const im = new Float64Array(256)
    if (e1 === e2) {
      const invE = aEvenInv[e1]!
      for (let c = 0; c < 2; c++) {
        for (let i = 0; i < 8; i++) {
          for (let j = 0; j < 8; j++) {
            re[(c * 8 + i) * 16 + (c * 8 + j)] = invE[i * 8 + j]!
          }
        }
      }
    }
    const invE2 = aEvenInv[e2]!
    for (const nb of couplings[e2]!) {
      const geo = computeGeoBlock(e1, nb.o)
      for (let rOut = 0; rOut < 16; rOut++) {
        const dst = rOut * 16
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const kc = nb.kOe[c1]![c2]!
            if (kc.re === 0 && kc.im === 0) continue
            for (let kf = 0; kf < 8; kf++) {
              const gr = geo.re[dst + c1 * 8 + kf]!
              const gi = geo.im[dst + c1 * 8 + kf]!
              const cr = -(gr * kc.re - gi * kc.im)
              const ci = -(gr * kc.im + gi * kc.re)
              for (let j = 0; j < 8; j++) {
                const akj = invE2[kf * 8 + j]!
                if (akj !== 0) {
                  re[dst + c2 * 8 + j] = re[dst + c2 * 8 + j]! + cr * akj
                  im[dst + c2 * 8 + j] = im[dst + c2 * 8 + j]! + ci * akj
                }
              }
            }
          }
        }
      }
    }
    return { re, im }
  }

  const forceU: Float64Array[] = needForces
    ? Array.from({ length: geom.vol * geom.ndim }, () => new Float64Array(3))
    : []
  const forcePhi: Float64Array[] = needForces
    ? Array.from({ length: geom.vol }, () => new Float64Array(8))
    : []

  if (needForces) {
    const gSign = opts.flipGaugeForceSign ? -1.0 : 1.0
    const rSign = opts.flipRotorForceSign ? -1.0 : 1.0
    for (let x = 0; x < geom.vol; x++) {
      const xEven = geom.eps[x]! > 0
      const hx = geom.halfIdx[x]!
      for (let mu = 0; mu < geom.ndim; mu++) {
        const y = geom.fwd[x]![mu]!
        const hy = geom.halfIdx[y]!
        const gXy = xEven ? computeGeoBlock(hx, hy) : computeGoeBlock(hx, hy)
        const gYx = xEven ? computeGoeBlock(hy, hx) : computeGeoBlock(hy, hx)
        const aXy: [[C64, C64], [C64, C64]] = [[C_ZERO, C_ZERO], [C_ZERO, C_ZERO]]
        const aYx: [[C64, C64], [C64, C64]] = [[C_ZERO, C_ZERO], [C_ZERO, C_ZERO]]
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            let s1r = 0
            let s1i = 0
            let s2r = 0
            let s2i = 0
            for (let f = 0; f < 8; f++) {
              const idx = (c1 * 8 + f) * 16 + (c2 * 8 + f)
              s1r += gXy.re[idx]!
              s1i += gXy.im[idx]!
              s2r += gYx.re[idx]!
              s2i += gYx.im[idx]!
            }
            aXy[c1]![c2] = { re: s1r, im: s1i }
            aYx[c1]![c2] = { re: s2r, im: s2i }
          }
        }
        const s = geom.linkSign[x]![mu]!
        const lidx = x * geom.ndim + mu
        const u = qToMat2(cfg.links[lidx]!)
        const uDag = qToMat2(qConj(cfg.links[lidx]!))
        const w = mat2Add(mat2Mul(u, aYx), mat2Mul(aXy, uDag))
        const fu = forceU[lidx]!
        for (let k = 0; k < 3; k++) fu[k] = gSign * 0.5 * s * reTrISigma(k, w)
      }
    }

    for (let x = 0; x < geom.vol; x++) {
      const bRe = new Float64Array(64)
      if (geom.eps[x]! > 0) {
        const gee = computeGeeBlock(geom.halfIdx[x]!, geom.halfIdx[x]!)
        for (let i = 0; i < 8; i++) {
          for (let j = 0; j < 8; j++) {
            bRe[i * 8 + j] = gee.re[i * 16 + j]! + gee.re[(8 + i) * 16 + (8 + j)]!
          }
        }
      } else {
        const base = geom.halfIdx[x]! * 16
        for (let i = 0; i < 8; i++) {
          const r0 = (base + i) * nS + base
          const r1 = (base + 8 + i) * nS + (base + 8)
          for (let j = 0; j < 8; j++) bRe[i * 8 + j] = sinvRe[r0 + j]! + sinvRe[r1 + j]!
        }
      }
      let tr0 = 0
      for (let i = 0; i < 8; i++) tr0 += bRe[i * 8 + i]!
      const fp = forcePhi[x]!
      fp[0] = rSign * gSmg * tr0
      const sEps = rSign * gSmg * geom.eps[x]!
      for (let m = 0; m < 7; m++) {
        const gm = gammas[m]!
        let trM = 0
        for (let i = 0; i < 8; i++) {
          for (let j = 0; j < 8; j++) {
            const gVal = gm[j * 8 + i]!
            if (gVal !== 0) trM += bRe[i * 8 + j]! * gVal
          }
        }
        fp[m + 1] = sEps * trM
      }
    }
  }

  let fullInvRe = new Float64Array(0)
  let fullInvIm = new Float64Array(0)
  if (needFullInv) {
    const n = 16 * geom.vol
    fullInvRe = new Float64Array(n * n)
    fullInvIm = new Float64Array(n * n)
    const allGeo: { re: Float64Array; im: Float64Array }[] = []
    for (let e = 0; e < hv; e++) {
      for (let o = 0; o < hv; o++) allGeo.push(computeGeoBlock(e, o))
    }
    for (let o1 = 0; o1 < hv; o1++) {
      const y1 = geom.oddSites[o1]!
      for (let o2 = 0; o2 < hv; o2++) {
        const y2 = geom.oddSites[o2]!
        for (let r = 0; r < 16; r++) {
          const src = (o1 * 16 + r) * nS + o2 * 16
          const dst = (y1 * 16 + r) * n + y2 * 16
          for (let c = 0; c < 16; c++) {
            fullInvRe[dst + c] = sinvRe[src + c]!
            fullInvIm[dst + c] = sinvIm[src + c]!
          }
        }
      }
    }
    for (let e = 0; e < hv; e++) {
      const xe = geom.evenSites[e]!
      for (let o = 0; o < hv; o++) {
        const yo = geom.oddSites[o]!
        const geo = allGeo[e * hv + o]!
        const goe = computeGoeBlock(o, e)
        for (let r = 0; r < 16; r++) {
          const dEo = (xe * 16 + r) * n + yo * 16
          const dOe = (yo * 16 + r) * n + xe * 16
          for (let c = 0; c < 16; c++) {
            fullInvRe[dEo + c] = geo.re[r * 16 + c]!
            fullInvIm[dEo + c] = geo.im[r * 16 + c]!
            fullInvRe[dOe + c] = goe.re[r * 16 + c]!
            fullInvIm[dOe + c] = goe.im[r * 16 + c]!
          }
        }
      }
    }
    for (let e1 = 0; e1 < hv; e1++) {
      const x1 = geom.evenSites[e1]!
      for (let e2 = 0; e2 < hv; e2++) {
        const x2 = geom.evenSites[e2]!
        const invE2 = aEvenInv[e2]!
        const blkRe = new Float64Array(256)
        const blkIm = new Float64Array(256)
        if (e1 === e2) {
          for (let c = 0; c < 2; c++) {
            for (let i = 0; i < 8; i++) {
              for (let j = 0; j < 8; j++) {
                blkRe[(c * 8 + i) * 16 + (c * 8 + j)] = invE2[i * 8 + j]!
              }
            }
          }
        }
        for (const nb of couplings[e2]!) {
          const geo = allGeo[e1 * hv + nb.o]!
          for (let rOut = 0; rOut < 16; rOut++) {
            const dst = rOut * 16
            for (let c1 = 0; c1 < 2; c1++) {
              for (let c2 = 0; c2 < 2; c2++) {
                const kc = nb.kOe[c1]![c2]!
                if (kc.re === 0 && kc.im === 0) continue
                for (let kf = 0; kf < 8; kf++) {
                  const gr = geo.re[dst + c1 * 8 + kf]!
                  const gi = geo.im[dst + c1 * 8 + kf]!
                  const cr = -(gr * kc.re - gi * kc.im)
                  const ci = -(gr * kc.im + gi * kc.re)
                  for (let j = 0; j < 8; j++) {
                    const akj = invE2[kf * 8 + j]!
                    if (akj !== 0) {
                      blkRe[dst + c2 * 8 + j] = blkRe[dst + c2 * 8 + j]! + cr * akj
                      blkIm[dst + c2 * 8 + j] = blkIm[dst + c2 * 8 + j]! + ci * akj
                    }
                  }
                }
              }
            }
          }
        }
        for (let r = 0; r < 16; r++) {
          const dst = (x1 * 16 + r) * n + x2 * 16
          for (let c = 0; c < 16; c++) {
            fullInvRe[dst + c] = blkRe[r * 16 + c]!
            fullInvIm[dst + c] = blkIm[r * 16 + c]!
          }
        }
      }
    }
  }

  return { logDetRe, phase, fullInvRe, fullInvIm, forceU, forcePhi }
}

function buildFullFermionMatrix(
  geom: LatticeGeom,
  cfg: FieldConfig,
  gSmg: number,
  mBreak: number,
  gammas: readonly Float64Array[],
): { readonly re: Float64Array; readonly im: Float64Array } {
  const n = 16 * geom.vol
  const re = new Float64Array(n * n)
  const im = new Float64Array(n * n)
  for (let x = 0; x < geom.vol; x++) {
    const ax = buildSiteYukawa(cfg.rotors[x]!, geom.eps[x]!, gSmg, mBreak, gammas)
    const base = x * 16
    for (let c = 0; c < 2; c++) {
      for (let i = 0; i < 8; i++) {
        const row = (base + c * 8 + i) * n + (base + c * 8)
        for (let j = 0; j < 8; j++) re[row + j] = re[row + j]! + ax[i * 8 + j]!
      }
    }
  }
  for (let x = 0; x < geom.vol; x++) {
    for (let mu = 0; mu < geom.ndim; mu++) {
      const y = geom.fwd[x]![mu]!
      const s = 0.5 * geom.linkSign[x]![mu]!
      const lidx = x * geom.ndim + mu
      const u = qToMat2(cfg.links[lidx]!)
      const ud = qToMat2(qConj(cfg.links[lidx]!))
      const bx = x * 16
      const by = y * 16
      for (let c1 = 0; c1 < 2; c1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          const kf = cScale(u[c1]![c2]!, s)
          const kb = cScale(ud[c1]![c2]!, -s)
          for (let f = 0; f < 8; f++) {
            const idx1 = (bx + c1 * 8 + f) * n + (by + c2 * 8 + f)
            re[idx1] = re[idx1]! + kf.re
            im[idx1] = im[idx1]! + kf.im
            const idx2 = (by + c1 * 8 + f) * n + (bx + c2 * 8 + f)
            re[idx2] = re[idx2]! + kb.re
            im[idx2] = im[idx2]! + kb.im
          }
        }
      }
    }
  }
  return { re, im }
}

function buildSkewMajoranaK1(
  geom: LatticeGeom,
  cfg: FieldConfig,
  corruptAsym = false,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const n = 2 * geom.vol
  const re = new Float64Array(n * n)
  const im = new Float64Array(n * n)
  const epsC: Mat2 = [[C_ZERO, C_ONE], [{ re: -1, im: 0 }, C_ZERO]]
  for (let x = 0; x < geom.vol; x++) {
    for (let mu = 0; mu < geom.ndim; mu++) {
      const y = geom.fwd[x]![mu]!
      const s = 0.5 * geom.linkSign[x]![mu]!
      const lidx = x * geom.ndim + mu
      const kf = mat2Scale(mat2Mul(epsC, qToMat2(cfg.links[lidx]!)), geom.eps[x]! * s)
      const kb = mat2Scale(mat2Mul(epsC, qToMat2(qConj(cfg.links[lidx]!))), -geom.eps[y]! * s)
      for (let c1 = 0; c1 < 2; c1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          const i1 = (x * 2 + c1) * n + (y * 2 + c2)
          re[i1] = re[i1]! + kf[c1]![c2]!.re
          im[i1] = im[i1]! + kf[c1]![c2]!.im
          const i2 = (y * 2 + c1) * n + (x * 2 + c2)
          re[i2] = re[i2]! + kb[c1]![c2]!.re
          im[i2] = im[i2]! + kb[c1]![c2]!.im
        }
      }
    }
  }
  if (corruptAsym) {
    re[0] = re[0]! + 0.45
    re[2] = re[2]! + 0.65
  }
  return { re, im }
}

function computeSigmaMinFromInv(n: number, gRe: Float64Array, gIm: Float64Array): number {
  const vRe = new Float64Array(n)
  const vIm = new Float64Array(n)
  let n2 = 0
  for (let i = 0; i < n; i++) {
    const ang = 0.37 * i + 0.11
    vRe[i] = Math.cos(ang) + (0.25 * ((i * 7 + 3) % 13)) / 13.0
    vIm[i] = Math.sin(ang)
    n2 += vRe[i]! * vRe[i]! + vIm[i]! * vIm[i]!
  }
  const invN = 1.0 / Math.sqrt(n2)
  for (let i = 0; i < n; i++) {
    vRe[i] = vRe[i]! * invN
    vIm[i] = vIm[i]! * invN
  }
  const wRe = new Float64Array(n)
  const wIm = new Float64Array(n)
  const uRe = new Float64Array(n)
  const uIm = new Float64Array(n)
  let maxSvSq = 1.0
  for (let iter = 0; iter < 16; iter++) {
    wRe.fill(0)
    wIm.fill(0)
    for (let i = 0; i < n; i++) {
      const vr = vRe[i]!
      const vi = vIm[i]!
      const row = i * n
      for (let j = 0; j < n; j++) {
        const gr = gRe[row + j]!
        const gi = gIm[row + j]!
        wRe[j] = wRe[j]! + (gr * vr + gi * vi)
        wIm[j] = wIm[j]! + (gr * vi - gi * vr)
      }
    }
    let norm2 = 0
    for (let i = 0; i < n; i++) {
      const row = i * n
      let sr = 0
      let si = 0
      for (let j = 0; j < n; j++) {
        const gr = gRe[row + j]!
        const gi = gIm[row + j]!
        const wr = wRe[j]!
        const wi = wIm[j]!
        sr += gr * wr - gi * wi
        si += gr * wi + gi * wr
      }
      uRe[i] = sr
      uIm[i] = si
      norm2 += sr * sr + si * si
    }
    maxSvSq = Math.sqrt(norm2)
    if (maxSvSq < 1e-30) return 0
    const inv = 1.0 / maxSvSq
    for (let i = 0; i < n; i++) {
      vRe[i] = uRe[i]! * inv
      vIm[i] = uIm[i]! * inv
    }
  }
  return 1.0 / Math.sqrt(maxSvSq)
}

interface Momenta {
  pU: Float64Array[]
  omega: Float64Array[]
}

function cloneMomenta(m: Momenta): Momenta {
  return {
    pU: m.pU.map((v) => new Float64Array(v)),
    omega: m.omega.map((v) => new Float64Array(v)),
  }
}

function sampleMomenta(geom: LatticeGeom, cfg: FieldConfig, rng: SplitMix64): Momenta {
  const pU: Float64Array[] = []
  for (let i = 0; i < geom.vol * geom.ndim; i++) {
    pU.push(new Float64Array([rng.nextNormal(), rng.nextNormal(), rng.nextNormal()]))
  }
  const omega: Float64Array[] = []
  for (let x = 0; x < geom.vol; x++) {
    const z = new Float64Array(8)
    for (let a = 0; a < 8; a++) z[a] = rng.nextNormal()
    const rx = cfg.rotors[x]!
    const d = dot8(z, rx)
    for (let a = 0; a < 8; a++) z[a] = z[a]! - d * rx[a]!
    omega.push(z)
  }
  return { pU, omega }
}

function kineticEnergy(m: Momenta): number {
  let k = 0
  for (const p of m.pU) k += 0.5 * (p[0]! * p[0]! + p[1]! * p[1]! + p[2]! * p[2]!)
  for (const w of m.omega) k += 0.5 * dot8(w, w)
  return k
}

function flipMomenta(m: Momenta): void {
  for (const p of m.pU) {
    p[0] = -p[0]!
    p[1] = -p[1]!
    p[2] = -p[2]!
  }
  for (const w of m.omega) {
    for (let a = 0; a < 8; a++) w[a] = -w[a]!
  }
}

function bosonicForces(
  geom: LatticeGeom,
  cfg: FieldConfig,
  beta: number,
  kappaRotor: number,
): { readonly fu: Float64Array[]; readonly fphi: Float64Array[] } {
  const fu: Float64Array[] = Array.from({ length: geom.vol * geom.ndim }, () => new Float64Array(3))
  if (beta !== 0) {
    for (let x = 0; x < geom.vol; x++) {
      for (let mu = 0; mu < geom.ndim; mu++) {
        const lidx = x * geom.ndim + mu
        const uLink = cfg.links[lidx]!
        const xMu = geom.fwd[x]![mu]!
        let vSum = mat2Zero()
        for (let nu = 0; nu < geom.ndim; nu++) {
          if (nu === mu) continue
          const xNu = geom.fwd[x]![nu]!
          const sf = qMul(
            qMul(cfg.links[x * geom.ndim + nu]!, cfg.links[xNu * geom.ndim + mu]!),
            qConj(cfg.links[xMu * geom.ndim + nu]!),
          )
          const xmNu = geom.bwd[x]![nu]!
          const xMuMNu = geom.bwd[xMu]![nu]!
          const sb = qMul(
            qMul(qConj(cfg.links[xmNu * geom.ndim + nu]!), cfg.links[xmNu * geom.ndim + mu]!),
            cfg.links[xMuMNu * geom.ndim + nu]!,
          )
          vSum = mat2Add(vSum, mat2Add(qToMat2(sf), qToMat2(sb)))
        }
        const vDag: Mat2 = [
          [cConj(vSum[0][0]), cConj(vSum[1][0])],
          [cConj(vSum[0][1]), cConj(vSum[1][1])],
        ]
        const w = mat2Mul(qToMat2(uLink), vDag)
        const out = fu[lidx]!
        for (let k = 0; k < 3; k++) out[k] = 0.5 * beta * reTrISigma(k, w)
      }
    }
  }
  const fphi: Float64Array[] = Array.from({ length: geom.vol }, () => new Float64Array(8))
  if (kappaRotor !== 0) {
    for (let x = 0; x < geom.vol; x++) {
      const out = fphi[x]!
      for (let mu = 0; mu < geom.ndim; mu++) {
        const rf = cfg.rotors[geom.fwd[x]![mu]!]!
        const rb = cfg.rotors[geom.bwd[x]![mu]!]!
        for (let a = 0; a < 8; a++) out[a] = out[a]! + kappaRotor * (rf[a]! + rb[a]!)
      }
    }
  }
  return { fu, fphi }
}

function totalAction(
  geom: LatticeGeom,
  cfg: FieldConfig,
  beta: number,
  gSmg: number,
  kappaRotor: number,
  gammas: readonly Float64Array[],
): number {
  const sg = -beta * geom.nPlaquettes * avgPlaquette(geom, cfg)
  const sr = -kappaRotor * (geom.vol * geom.ndim) * avgRotorNn(geom, cfg)
  const fs = solveFermion(geom, cfg, gSmg, 0.0, gammas, false, false)
  return sg + sr - fs.logDetRe
}

function totalForces(
  geom: LatticeGeom,
  cfg: FieldConfig,
  beta: number,
  gSmg: number,
  kappaRotor: number,
  gammas: readonly Float64Array[],
  opts: FermionSolveOpts = {},
): { readonly fu: Float64Array[]; readonly fphi: Float64Array[] } {
  const { fu, fphi } = bosonicForces(geom, cfg, beta, kappaRotor)
  const fs = solveFermion(geom, cfg, gSmg, 0.0, gammas, true, false, opts)
  for (let i = 0; i < fu.length; i++) {
    const dst = fu[i]!
    const src = fs.forceU[i]!
    for (let k = 0; k < 3; k++) dst[k] = dst[k]! + src[k]!
  }
  for (let x = 0; x < geom.vol; x++) {
    const dst = fphi[x]!
    const src = fs.forcePhi[x]!
    for (let a = 0; a < 8; a++) dst[a] = dst[a]! + src[a]!
    const rx = cfg.rotors[x]!
    const d = dot8(dst, rx)
    for (let a = 0; a < 8; a++) dst[a] = dst[a]! - d * rx[a]!
  }
  return { fu, fphi }
}

function kickMomenta(m: Momenta, fu: readonly Float64Array[], fphi: readonly Float64Array[], h: number): void {
  for (let i = 0; i < m.pU.length; i++) {
    const p = m.pU[i]!
    const f = fu[i]!
    p[0] = p[0]! + h * f[0]!
    p[1] = p[1]! + h * f[1]!
    p[2] = p[2]! + h * f[2]!
  }
  for (let x = 0; x < m.omega.length; x++) {
    const w = m.omega[x]!
    const f = fphi[x]!
    for (let a = 0; a < 8; a++) w[a] = w[a]! + h * f[a]!
  }
}

function driftFields(cfg: FieldConfig, m: Momenta, dt: number): void {
  for (let i = 0; i < cfg.links.length; i++) {
    const p = m.pU[i]!
    cfg.links[i] = qNormalize(qMul(qFromExp(dt * p[0]!, dt * p[1]!, dt * p[2]!), cfg.links[i]!))
  }
  for (let x = 0; x < cfg.rotors.length; x++) {
    const w = m.omega[x]!
    const v = Math.sqrt(dot8(w, w))
    if (v > 1e-15) {
      const th = v * dt
      const c = Math.cos(th)
      const s = Math.sin(th)
      const invV = 1.0 / v
      const phiOld = cfg.rotors[x]!
      const phiNew = new Float64Array(8)
      const wNew = new Float64Array(8)
      for (let a = 0; a < 8; a++) {
        const ua = w[a]! * invV
        phiNew[a] = c * phiOld[a]! + s * ua
        wNew[a] = -(v * s) * phiOld[a]! + c * w[a]!
      }
      const nrm = Math.sqrt(dot8(phiNew, phiNew))
      for (let a = 0; a < 8; a++) phiNew[a] = phiNew[a]! / nrm
      const d = dot8(wNew, phiNew)
      for (let a = 0; a < 8; a++) wNew[a] = wNew[a]! - d * phiNew[a]!
      cfg.rotors[x] = phiNew
      m.omega[x] = wNew
    }
  }
}

function integrateTrajectory(
  geom: LatticeGeom,
  cfg: FieldConfig,
  mom: Momenta,
  beta: number,
  gSmg: number,
  kappaRotor: number,
  gammas: readonly Float64Array[],
  nSteps: number,
  dt: number,
  opts: FermionSolveOpts & { readonly useAsymmetricEuler?: boolean } = {},
): void {
  if (opts.useAsymmetricEuler) {
    for (let step = 0; step < nSteps; step++) {
      const { fu, fphi } = totalForces(geom, cfg, beta, gSmg, kappaRotor, gammas, opts)
      kickMomenta(mom, fu, fphi, dt)
      driftFields(cfg, mom, dt)
    }
    return
  }
  const f0 = totalForces(geom, cfg, beta, gSmg, kappaRotor, gammas, opts)
  kickMomenta(mom, f0.fu, f0.fphi, 0.5 * dt)
  for (let step = 0; step < nSteps; step++) {
    driftFields(cfg, mom, dt)
    const f = totalForces(geom, cfg, beta, gSmg, kappaRotor, gammas, opts)
    kickMomenta(mom, f.fu, f.fphi, step + 1 === nSteps ? 0.5 * dt : dt)
  }
}

export interface SignProblemProbeReport {
  readonly maxImagRatio: number
  readonly minCosPhase: number
  readonly avgPhaseAbs: number
  readonly negativeRealCount: number
}

export function runU2SignControl(
  samples = 12,
  thetaU2 = 0.45,
  muChem = 0.55,
  seed = 0x51a70002n,
): SignProblemProbeReport {
  const geom = buildGeom([2, 2, 2])
  const rng = new SplitMix64(seed)
  const n1 = 2 * geom.vol
  const gSmg = 1.0
  let maxImagRatio = 0
  let minCosPhase = 1.0
  let sumCos = 0
  let sumSin = 0
  let negativeRealCount = 0
  const pfwd = cScale({ re: Math.cos(thetaU2), im: Math.sin(thetaU2) }, Math.exp(muChem))
  const pbwd = cScale({ re: Math.cos(thetaU2), im: -Math.sin(thetaU2) }, Math.exp(-muChem))
  for (let sIdx = 0; sIdx < samples; sIdx++) {
    const cfg = sampleConfig(geom, rng)
    const re = new Float64Array(n1 * n1)
    const im = new Float64Array(n1 * n1)
    for (let x = 0; x < geom.vol; x++) {
      for (let c = 0; c < 2; c++) {
        const idx = (x * 2 + c) * n1 + (x * 2 + c)
        re[idx] = gSmg * cfg.rotors[x]![0]!
        im[idx] = gSmg * geom.eps[x]! * cfg.rotors[x]![1]!
      }
    }
    for (let x = 0; x < geom.vol; x++) {
      for (let mu = 0; mu < geom.ndim; mu++) {
        const y = geom.fwd[x]![mu]!
        const s = 0.5 * geom.linkSign[x]![mu]!
        const lidx = x * geom.ndim + mu
        const u = qToMat2(cfg.links[lidx]!)
        const ud = qToMat2(qConj(cfg.links[lidx]!))
        const fm = mu === 0 ? pfwd : C_ONE
        const bm = mu === 0 ? pbwd : C_ONE
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const kf = cScale(cMul(u[c1]![c2]!, fm), s)
            const kb = cScale(cMul(ud[c1]![c2]!, bm), -s)
            const i1 = (x * 2 + c1) * n1 + (y * 2 + c2)
            re[i1] = re[i1]! + kf.re
            im[i1] = im[i1]! + kf.im
            const i2 = (y * 2 + c1) * n1 + (x * 2 + c2)
            re[i2] = re[i2]! + kb.re
            im[i2] = im[i2]! + kb.im
          }
        }
      }
    }
    const lu = complexLu(n1, re, im)
    const cPh = Math.cos(lu.phase)
    const sPh = Math.sin(lu.phase)
    maxImagRatio = Math.max(maxImagRatio, Math.abs(sPh))
    minCosPhase = Math.min(minCosPhase, cPh)
    sumCos += cPh
    sumSin += sPh
    if (cPh < 0) negativeRealCount++
  }
  return {
    maxImagRatio,
    minCosPhase,
    avgPhaseAbs: Math.hypot(sumCos / samples, sumSin / samples),
    negativeRealCount,
  }
}

function det4Complex(a: readonly (readonly C64[])[]): C64 {
  const a0 = a[0]!
  const a1 = a[1]!
  const a2 = a[2]!
  const a3 = a[3]!
  const m01 = cSub(cMul(a0[0]!, a1[1]!), cMul(a0[1]!, a1[0]!))
  const m02 = cSub(cMul(a0[0]!, a1[2]!), cMul(a0[2]!, a1[0]!))
  const m03 = cSub(cMul(a0[0]!, a1[3]!), cMul(a0[3]!, a1[0]!))
  const m12 = cSub(cMul(a0[1]!, a1[2]!), cMul(a0[2]!, a1[1]!))
  const m13 = cSub(cMul(a0[1]!, a1[3]!), cMul(a0[3]!, a1[1]!))
  const m23 = cSub(cMul(a0[2]!, a1[3]!), cMul(a0[3]!, a1[2]!))

  const n23 = cSub(cMul(a2[2]!, a3[3]!), cMul(a2[3]!, a3[2]!))
  const n13 = cSub(cMul(a2[1]!, a3[3]!), cMul(a2[3]!, a3[1]!))
  const n12 = cSub(cMul(a2[1]!, a3[2]!), cMul(a2[2]!, a3[1]!))
  const n03 = cSub(cMul(a2[0]!, a3[3]!), cMul(a2[3]!, a3[0]!))
  const n02 = cSub(cMul(a2[0]!, a3[2]!), cMul(a2[2]!, a3[0]!))
  const n01 = cSub(cMul(a2[0]!, a3[1]!), cMul(a2[1]!, a3[0]!))

  return cAdd(
    cSub(
      cAdd(cAdd(cSub(cMul(m01, n23), cMul(m02, n13)), cMul(m03, n12)), cMul(m12, n03)),
      cMul(m13, n02),
    ),
    cMul(m23, n01),
  )
}

function wick2fSinglet(
  n: number,
  gRe: Float64Array,
  gIm: Float64Array,
  y: number,
  x: number,
): C64 {
  const yBase = y * 16
  const xBase = x * 16
  let sum = C_ZERO
  for (let i = 0; i < 8; i++) {
    const r0 = (yBase + i) * n + xBase
    const r1 = (yBase + 8 + i) * n + xBase
    for (let j = 0; j < 8; j++) {
      const g00: C64 = { re: gRe[r0 + j]!, im: gIm[r0 + j]! }
      const g01: C64 = { re: gRe[r0 + 8 + j]!, im: gIm[r0 + 8 + j]! }
      const g10: C64 = { re: gRe[r1 + j]!, im: gIm[r1 + j]! }
      const g11: C64 = { re: gRe[r1 + 8 + j]!, im: gIm[r1 + 8 + j]! }
      sum = cAdd(sum, cSub(cMul(g00, g11), cMul(g01, g10)))
    }
  }
  return cScale(sum, 0.125)
}

const SINGLET_4: readonly (readonly [readonly [number, number, number, number], number])[] = [
  [[0, 1, 0, 1], 1.0],
  [[0, 1, 1, 0], -1.0],
  [[1, 0, 0, 1], -1.0],
  [[1, 0, 1, 0], 1.0],
]

function wick4fQuartet(
  n: number,
  gRe: Float64Array,
  gIm: Float64Array,
  y: number,
  x: number,
): C64 {
  const yBase = y * 16
  const xBase = x * 16
  let sum = C_ZERO
  for (const [cy, sy] of SINGLET_4) {
    for (const [cx, sx] of SINGLET_4) {
      const mat: C64[][] = []
      for (let p = 0; p < 4; p++) {
        const rowOff = (yBase + cy[p]! * 8 + p) * n + xBase
        const row: C64[] = []
        for (let q = 0; q < 4; q++) {
          const idx = rowOff + cx[q]! * 8 + q
          row.push({ re: gRe[idx]!, im: gIm[idx]! })
        }
        mat.push(row)
      }
      sum = cAdd(sum, cScale(det4Complex(mat), sy * sx))
    }
  }
  return cScale(sum, 1.0 / 16.0)
}

function measureLocalBilinears(
  geom: LatticeGeom,
  cfg: FieldConfig,
  gSmg: number,
  mBreak: number,
  gammas: readonly Float64Array[],
  computeWickCorr = false,
): {
  readonly sigmaMin: number
  readonly bilinears28: Float64Array
  readonly maxBilinear: number
  readonly chi28: number
  readonly reG1Zero: number
  readonly luttingerSuppression: number
  readonly c2fSingletDt1: number
  readonly c4fDt1: number
} {
  const fs = solveFermion(geom, cfg, gSmg, mBreak, gammas, false, true)
  const n = 16 * geom.vol
  const gRe = fs.fullInvRe
  const gIm = fs.fullInvIm
  const sigmaMin = computeSigmaMinFromInv(n, gRe, gIm)
  const bilinears28 = new Float64Array(28)
  let reG1Sum = 0
  for (let x = 0; x < geom.vol; x++) {
    const base = x * 16
    const epsX = geom.eps[x]!
    const loc = new Float64Array(64)
    for (let i = 0; i < 8; i++) {
      const r0 = (base + i) * n + base
      const r1 = (base + 8 + i) * n + (base + 8)
      for (let j = 0; j < 8; j++) loc[i * 8 + j] = gRe[r0 + j]! + gRe[r1 + j]!
      reG1Sum += loc[i * 8 + i]!
    }
    let pIdx = 0
    for (let a = 0; a < 8; a++) {
      for (let b = a + 1; b < 8; b++) {
        bilinears28[pIdx] = bilinears28[pIdx]! + epsX * (loc[a * 8 + b]! - loc[b * 8 + a]!)
        pIdx++
      }
    }
  }
  const normB = 1.0 / (4.0 * geom.vol)
  let maxBilinear = 0
  let bilinSq = 0
  for (let i = 0; i < 28; i++) {
    const v = bilinears28[i]! * normB
    bilinears28[i] = v
    maxBilinear = Math.max(maxBilinear, Math.abs(v))
    bilinSq += v * v
  }
  const reG1Zero = reG1Sum / (16.0 * geom.vol)

  // Wilson-line temporal propagator for Luttinger-zero suppression
  const lt = geom.dims[0]!
  const c1fWl = new Float64Array(lt)
  for (let x = 0; x < geom.vol; x++) {
    let wLine = QUAT_ID
    let cur = x
    let bcSign = 1.0
    for (let dt = 0; dt < lt; dt++) {
      const wm = qToMat2(wLine)
      let tr = 0
      for (let c1 = 0; c1 < 2; c1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          const w12 = wm[c1]![c2]!
          for (let f = 0; f < 8; f++) {
            const idx = (cur * 16 + c2 * 8 + f) * n + (x * 16 + c1 * 8 + f)
            tr += w12.re * gRe[idx]! - w12.im * gIm[idx]!
          }
        }
      }
      c1fWl[dt] = c1fWl[dt]! + (bcSign * tr) / (16.0 * geom.vol)
      if (geom.coords[cur]![0]! + 1 === lt) bcSign = -bcSign
      wLine = qMul(wLine, cfg.links[cur * geom.ndim]!)
      cur = geom.fwd[cur]![0]!
    }
  }
  const omega0 = PI / lt
  let geRe = 0
  let geIm = 0
  for (let dt = 0; dt < lt; dt++) {
    const ang = omega0 * dt
    geRe += c1fWl[dt]! * Math.cos(ang)
    geIm += c1fWl[dt]! * Math.sin(ang)
  }
  const luttingerSuppression = Math.hypot(geRe, geIm) * Math.sin(omega0)
  let c2fSingletDt1 = 0
  let c4fDt1 = 0
  if (computeWickCorr) {
    for (let x = 0; x < geom.vol; x++) {
      const tx = geom.coords[x]![0]!
      for (let y = 0; y < geom.vol; y++) {
        const ty = geom.coords[y]![0]!
        const dtRaw = (ty + lt - tx) % lt
        const dt = Math.min(dtRaw, lt - dtRaw)
        if (dt === 1) {
          c2fSingletDt1 += wick2fSinglet(n, gRe, gIm, y, x).re
          c4fDt1 += wick4fQuartet(n, gRe, gIm, y, x).re
        }
      }
    }
    c2fSingletDt1 /= geom.vol
    c4fDt1 /= geom.vol
  }
  return {
    sigmaMin,
    bilinears28,
    maxBilinear,
    chi28: geom.vol * bilinSq,
    reG1Zero,
    luttingerSuppression,
    c2fSingletDt1,
    c4fDt1,
  }
}

export interface ParityMicroBenchmark {
  readonly l4Seed: number
  readonly l4Beta: number
  readonly l4Gsmg: number
  readonly l4LogDet: number
  readonly l4DetPhaseSin: number
  readonly l4Plaquette: number
  readonly l4RotorNn: number
  readonly l4SigmaMin: number
  readonly l4GaugeForceNorm: number
  readonly l4RotorForceNorm: number
  readonly l4AfterStepPlaquette: number
  readonly l4AfterStepRotorNn: number
  readonly l4AfterStepDeltaH: number
  readonly l4ReversibilityErr: number
  readonly l4MaxBilinear: number
  readonly l4Chi28: number
  readonly l4ReG1Zero: number
  readonly l4LuttingerSuppression: number
  readonly l4C2fSingletDt1: number
  readonly l4C4fDt1: number
  readonly l4PfaffianSqErr: number
  readonly u2NegControlAvgPhaseAbs: number
  readonly reweightNeff: number
  readonly reweightPlaquette: number
  readonly reweightRotorNn: number
  readonly gsExplicitBreakActive4Min: number
  readonly gsExplicitBreakOrth24Max: number
}

export function runParityMicroBenchmark(): ParityMicroBenchmark {
  const gammas = buildOctGammas(false)
  const g4 = buildGeom([4, 4])
  const seed = 0x51a70001n
  const rng = new SplitMix64(seed)
  const cfg = sampleConfig(g4, rng)
  const beta = 2.0
  const gSmg = 2.0

  const fs = solveFermion(g4, cfg, gSmg, 0.0, gammas, true, false)
  const obs0 = measureLocalBilinears(g4, cfg, gSmg, 0.0, gammas, true)
  const plaq0 = avgPlaquette(g4, cfg)
  const rnn0 = avgRotorNn(g4, cfg)

  const { fu, fphi } = totalForces(g4, cfg, beta, gSmg, 0.0, gammas)
  let gNormSq = 0
  for (const v of fu) gNormSq += v[0]! * v[0]! + v[1]! * v[1]! + v[2]! * v[2]!
  let rNormSq = 0
  for (const v of fphi) rNormSq += dot8(v, v)

  const cfg1 = cloneConfig(cfg)
  const mom1 = sampleMomenta(g4, cfg1, rng)
  const mom0 = cloneMomenta(mom1)
  const h0 = kineticEnergy(mom1) + totalAction(g4, cfg1, beta, gSmg, 0.0, gammas)
  integrateTrajectory(g4, cfg1, mom1, beta, gSmg, 0.0, gammas, 4, 0.06)
  const h1 = kineticEnergy(mom1) + totalAction(g4, cfg1, beta, gSmg, 0.0, gammas)
  const afterPlaq = avgPlaquette(g4, cfg1)
  const afterRnn = avgRotorNn(g4, cfg1)
  const afterDh = h1 - h0

  const cfgRev = cloneConfig(cfg1)
  const momRev = cloneMomenta(mom1)
  flipMomenta(momRev)
  integrateTrajectory(g4, cfgRev, momRev, beta, gSmg, 0.0, gammas, 4, 0.06)
  flipMomenta(momRev)
  let revErr = 0
  for (let i = 0; i < cfg.links.length; i++) {
    const q0 = cfg.links[i]!
    const q2 = cfgRev.links[i]!
    revErr = Math.max(
      revErr,
      Math.abs(q0.a0 - q2.a0),
      Math.abs(q0.a1 - q2.a1),
      Math.abs(q0.a2 - q2.a2),
      Math.abs(q0.a3 - q2.a3),
    )
    for (let k = 0; k < 3; k++) {
      revErr = Math.max(revErr, Math.abs(mom0.pU[i]![k]! - momRev.pU[i]![k]!))
    }
  }
  for (let x = 0; x < g4.vol; x++) {
    for (let a = 0; a < 8; a++) {
      revErr = Math.max(
        revErr,
        Math.abs(cfg.rotors[x]![a]! - cfgRev.rotors[x]![a]!),
        Math.abs(mom0.omega[x]![a]! - momRev.omega[x]![a]!),
      )
    }
  }

  const skew = buildSkewMajoranaK1(g4, cfg, false)
  const nK = 2 * g4.vol
  const pf = pfaffianLogComplex(nK, skew.re, skew.im)
  const luA = complexLu(nK, skew.re, skew.im)
  const pfErr = Math.abs(2.0 * pf.logAbs - luA.logAbsDet) / Math.max(1.0, Math.abs(luA.logAbsDet))

  const neg = runU2SignControl(12, 0.45, 0.55, 0x51a70002n)

  const g3 = buildGeom([2, 2, 2])
  const rngRw = new SplitMix64(0x51a70003n)
  const rwLds: number[] = []
  const rwPs: number[] = []
  const rwRs: number[] = []
  for (let i = 0; i < 16; i++) {
    const c = sampleConfig(g3, rngRw)
    const fS = solveFermion(g3, c, 2.0, 0.0, gammas, false, false)
    rwLds.push(fS.logDetRe)
    rwPs.push(avgPlaquette(g3, c))
    rwRs.push(avgRotorNn(g3, c))
  }
  const mld = Math.max(...rwLds)
  const ws = rwLds.map((l) => Math.exp(l - mld))
  const sw = ws.reduce((a, b) => a + b, 0)
  const sw2 = ws.reduce((a, b) => a + b * b, 0)
  const rwNeff = (sw * sw) / sw2
  const rwPlaq = rwPs.reduce((acc, v, i) => acc + v * ws[i]!, 0) / sw
  const rwRnn = rwRs.reduce((acc, v, i) => acc + v * ws[i]!, 0) / sw

  const obsBrk = measureLocalBilinears(g3, coldAlignedConfig(g3, 1), 2.0, 0.6, gammas)
  const activeSet = new Set([0, 13, 22, 27])
  let activeMin = Infinity
  let orthMax = 0
  for (let i = 0; i < 28; i++) {
    const v = Math.abs(obsBrk.bilinears28[i]!)
    if (activeSet.has(i)) activeMin = Math.min(activeMin, v)
    else orthMax = Math.max(orthMax, v)
  }

  return {
    l4Seed: Number(seed),
    l4Beta: beta,
    l4Gsmg: gSmg,
    l4LogDet: fs.logDetRe,
    l4DetPhaseSin: Math.sin(fs.phase),
    l4Plaquette: plaq0,
    l4RotorNn: rnn0,
    l4SigmaMin: obs0.sigmaMin,
    l4GaugeForceNorm: Math.sqrt(gNormSq),
    l4RotorForceNorm: Math.sqrt(rNormSq),
    l4AfterStepPlaquette: afterPlaq,
    l4AfterStepRotorNn: afterRnn,
    l4AfterStepDeltaH: afterDh,
    l4ReversibilityErr: revErr,
    l4MaxBilinear: obs0.maxBilinear,
    l4Chi28: obs0.chi28,
    l4ReG1Zero: obs0.reG1Zero,
    l4LuttingerSuppression: obs0.luttingerSuppression,
    l4C2fSingletDt1: obs0.c2fSingletDt1,
    l4C4fDt1: obs0.c4fDt1,
    l4PfaffianSqErr: pfErr,
    u2NegControlAvgPhaseAbs: neg.avgPhaseAbs,
    reweightNeff: rwNeff,
    reweightPlaquette: rwPlaq,
    reweightRotorNn: rwRnn,
    gsExplicitBreakActive4Min: activeMin,
    gsExplicitBreakOrth24Max: orthMax,
  }
}

// =================================================================================================
// 4. LIVE PERTURBED-COMPUTATION PROBES (FOR 10/10 LIVE MUTANT SUITE)
// =================================================================================================

export function probeSchurVsDenseRelErr(flipSchurSign = false): number {
  const gammas = buildOctGammas(false)
  const g3 = buildGeom([2, 2, 2])
  const cfg = sampleConfig(g3, new SplitMix64(0x9101n))
  const fs = solveFermion(g3, cfg, 2.0, 0.0, gammas, false, false, { flipSchurSign })
  const full = buildFullFermionMatrix(g3, cfg, 2.0, 0.0, gammas)
  const lu = complexLu(16 * g3.vol, full.re, full.im)
  return Math.abs(fs.logDetRe - lu.logAbsDet) / Math.max(1.0, Math.abs(lu.logAbsDet))
}

export function probePfaffianSqRelErr(corruptAsym = false): number {
  const g3 = buildGeom([2, 2, 2])
  const cfg = sampleConfig(g3, new SplitMix64(0x9102n))
  const skew = buildSkewMajoranaK1(g3, cfg, corruptAsym)
  const n = 2 * g3.vol
  const pf = pfaffianLogComplex(n, skew.re, skew.im)
  const lu = complexLu(n, skew.re, skew.im)
  return Math.abs(2.0 * pf.logAbs - lu.logAbsDet) / Math.max(1.0, Math.abs(lu.logAbsDet))
}

export function probeHmcForceFdRelErr(opts: {
  readonly flipGaugeForceSign?: boolean
  readonly flipRotorForceSign?: boolean
}): { readonly gaugeRelErr: number; readonly rotorRelErr: number } {
  const gammas = buildOctGammas(false)
  const g3 = buildGeom([2, 2, 2])
  const cfg = sampleConfig(g3, new SplitMix64(0x9103n))
  const beta = 2.0
  const gSmg = 2.0
  const kappa = 0.4
  const { fu, fphi } = totalForces(g3, cfg, beta, gSmg, kappa, gammas, opts)
  const eps = 1e-6

  let gaugeRelErr = 0
  for (let lidx = 0; lidx < 2; lidx++) {
    for (let k = 0; k < 3; k++) {
      const cp = cloneConfig(cfg)
      const cm = cloneConfig(cfg)
      const vp = [0, 0, 0]
      const vm = [0, 0, 0]
      vp[k] = eps
      vm[k] = -eps
      cp.links[lidx] = qNormalize(qMul(qFromExp(vp[0]!, vp[1]!, vp[2]!), cp.links[lidx]!))
      cm.links[lidx] = qNormalize(qMul(qFromExp(vm[0]!, vm[1]!, vm[2]!), cm.links[lidx]!))
      const fd =
        -(totalAction(g3, cp, beta, gSmg, kappa, gammas) - totalAction(g3, cm, beta, gSmg, kappa, gammas)) /
        (2.0 * eps)
      gaugeRelErr = Math.max(gaugeRelErr, Math.abs(fu[lidx]![k]! - fd) / Math.max(1.0, Math.abs(fd)))
    }
  }

  let rotorRelErr = 0
  for (let x = 0; x < 2; x++) {
    for (let a = 0; a < 4; a++) {
      const rx = cfg.rotors[x]!
      const t = new Float64Array(8)
      for (let b = 0; b < 8; b++) t[b] = (b === a ? 1.0 : 0.0) - rx[a]! * rx[b]!
      const tn = Math.sqrt(dot8(t, t))
      if (tn < 0.2) continue
      for (let b = 0; b < 8; b++) t[b] = t[b]! / tn
      const cp = cloneConfig(cfg)
      const cm = cloneConfig(cfg)
      for (let b = 0; b < 8; b++) {
        cp.rotors[x]![b] = Math.cos(eps) * rx[b]! + Math.sin(eps) * t[b]!
        cm.rotors[x]![b] = Math.cos(eps) * rx[b]! - Math.sin(eps) * t[b]!
      }
      const fd =
        -(totalAction(g3, cp, beta, gSmg, kappa, gammas) - totalAction(g3, cm, beta, gSmg, kappa, gammas)) /
        (2.0 * eps)
      const an = dot8(fphi[x]!, t)
      rotorRelErr = Math.max(rotorRelErr, Math.abs(an - fd) / Math.max(1.0, Math.abs(fd)))
    }
  }
  return { gaugeRelErr, rotorRelErr }
}

export function probeReversibilityErr(useAsymmetricEuler = false): number {
  const gammas = buildOctGammas(false)
  const g3 = buildGeom([2, 2, 2])
  const rng = new SplitMix64(0x9104n)
  const cfg = sampleConfig(g3, rng)
  const mom0 = sampleMomenta(g3, cfg, rng)
  const cfg1 = cloneConfig(cfg)
  const mom1 = cloneMomenta(mom0)
  integrateTrajectory(g3, cfg1, mom1, 2.0, 2.0, 0.3, gammas, 4, 0.08, { useAsymmetricEuler })
  flipMomenta(mom1)
  integrateTrajectory(g3, cfg1, mom1, 2.0, 2.0, 0.3, gammas, 4, 0.08, { useAsymmetricEuler })
  flipMomenta(mom1)
  let err = 0
  for (let i = 0; i < cfg.links.length; i++) {
    const q0 = cfg.links[i]!
    const q2 = cfg1.links[i]!
    err = Math.max(
      err,
      Math.abs(q0.a0 - q2.a0),
      Math.abs(q0.a1 - q2.a1),
      Math.abs(q0.a2 - q2.a2),
      Math.abs(q0.a3 - q2.a3),
    )
    for (let k = 0; k < 3; k++) err = Math.max(err, Math.abs(mom0.pU[i]![k]! - mom1.pU[i]![k]!))
  }
  for (let x = 0; x < g3.vol; x++) {
    for (let a = 0; a < 8; a++) {
      err = Math.max(
        err,
        Math.abs(cfg.rotors[x]![a]! - cfg1.rotors[x]![a]!),
        Math.abs(mom0.omega[x]![a]! - mom1.omega[x]![a]!),
      )
    }
  }
  return err
}

export function probeReweightingBackreactionShift(forceConstantWeights = false): number {
  const gammas = buildOctGammas(false)
  const g3 = buildGeom([2, 2, 2])
  const rng = new SplitMix64(0x51a70003n)
  const lds: number[] = []
  const rnns: number[] = []
  for (let i = 0; i < 24; i++) {
    const c = sampleConfig(g3, rng)
    lds.push(solveFermion(g3, c, 2.0, 0.0, gammas, false, false).logDetRe)
    rnns.push(avgRotorNn(g3, c))
  }
  const qMean = rnns.reduce((a, b) => a + b, 0) / rnns.length
  const mld = Math.max(...lds)
  const ws = forceConstantWeights ? lds.map(() => 1.0) : lds.map((l) => Math.exp(l - mld))
  const sw = ws.reduce((a, b) => a + b, 0)
  const uMean = rnns.reduce((acc, v, i) => acc + v * ws[i]!, 0) / sw
  return uMean - qMean
}

export function probeBilinearBreakAndLuttinger(opts: {
  readonly mBreak?: number
  readonly higgsScalarAligned?: boolean
}): { readonly active4Min: number; readonly maxBilinear: number; readonly absReG1Zero: number } {
  const gammas = buildOctGammas(false)
  const g3 = buildGeom([2, 2, 2])
  const cfg = opts.higgsScalarAligned
    ? coldAlignedConfig(g3, 0)
    : opts.mBreak && opts.mBreak > 0
      ? coldAlignedConfig(g3, 1)
      : sampleConfig(g3, new SplitMix64(0x9105n))
  const obs = measureLocalBilinears(g3, cfg, 2.0, opts.mBreak ?? 0.0, gammas)
  const activeIdx = [0, 13, 22, 27]
  const active4Min = Math.min(...activeIdx.map((i) => Math.abs(obs.bilinears28[i]!)))
  return {
    active4Min,
    maxBilinear: obs.maxBilinear,
    absReG1Zero: Math.abs(obs.reG1Zero),
  }
}
