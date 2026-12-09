// =================================================================================================
// 4D D_4 NEUBERGER OVERLAP / ATIYAH-SINGER INDEX, LUSCHER CHIRAL MEASURE BERRY CURVATURE,
// AND SIMULTANEOUSLY DYNAMICALLY GAUGED SU(2) x Spin(7) UNQUENCHED CHIRAL SMG ENGINE (TYPESCRIPT)
// =================================================================================================
//
// Zero external dependencies, strict TypeScript (--strict --noUncheckedIndexedAccess),
// strictly deterministic (zero unseeded host randomness; bit-exact 64-bit SplitMix64 mirroring
// code/compute/physics/chiral-overlap-luscher-smg-rust/src/main.rs).
//
// Provides independent TypeScript cross-language verification (< 1e-9 parity vs Rust) and live
// perturbed-computation mutant probes across all three pillars:
//   1. 4D D_4 Neuberger overlap operator D_ov(U), GW relation, gamma_5-Hermiticity, gamma_hat_5,
//      and live U(1) instanton Atiyah-Singer index (Q_top in {-1, 0, +1}).
//   2. Live Luscher chiral fermion measure Berry curvature F_{st} = i Tr(P_+ [d_s P_+, d_t P_+])
//      and closed-plaquette Bargmann phase in 2D (3-4-5-0 vs anomalous) and 4D D_4 (16-Weyl SM
//      hypercharge vs anomalous 15-Weyl and single-Weyl controls).
//   3. Simultaneously dynamically gauged SU(2) + dynamical staggered/mirror fermion + Spin(7) S^7
//      rotor HMC micro-benchmark (Schur log det M, Kramers reality, analytic gauge & rotor forces
//      vs finite differences, symplectic leapfrog reversibility, 2f singlet & 4f quartet Wick
//      correlators, and Golterman-Shamir explicit symmetry breaking).
// =================================================================================================

const PI = Math.PI
const MASK64 = (1n << 64n) - 1n

// =================================================================================================
// 1. BIT-EXACT 64-BIT SPLITMIX64, COMPLEX, QUATERNION, AND FLAT-ARRAY LINEAR ALGEBRA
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

function cCis(theta: number): C64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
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
function cDiv(a: C64, b: C64): C64 {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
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

function cmatDag(a: CMat): CMat {
  const n = a.n
  const out = makeCMat(n)
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let j = 0; j < n; j++) {
      out.re[j * n + i] = a.re[iOff + j]!
      out.im[j * n + i] = -a.im[iOff + j]!
    }
  }
  return out
}

/** Complex Hermitian cyclic Jacobi eigensolver (`A V = V diag(vals)`). */
function hermitianJacobi(mat: CMat): {
  readonly vals: Float64Array
  readonly vecRe: Float64Array
  readonly vecIm: Float64Array
} {
  const n = mat.n
  const ar = new Float64Array(mat.re)
  const ai = new Float64Array(mat.im)
  const vr = new Float64Array(n * n)
  const vi = new Float64Array(n * n)
  for (let i = 0; i < n; i++) vr[i * n + i] = 1.0

  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0.0
    for (let p = 0; p < n; p++) {
      const pOff = p * n
      for (let q = p + 1; q < n; q++) {
        const r = Math.hypot(ar[pOff + q]!, ai[pOff + q]!)
        if (r > maxOff) maxOff = r
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < n; p++) {
      const pOff = p * n
      for (let q = p + 1; q < n; q++) {
        const apqr = ar[pOff + q]!
        const apqi = ai[pOff + q]!
        const rAbs = Math.hypot(apqr, apqi)
        if (rAbs < 1e-16) continue
        const ur = apqr / rAbs
        const ui = apqi / rAbs
        const app = ar[pOff + p]!
        const aqq = ar[q * n + q]!
        const tau = (aqq - app) / (2.0 * rAbs)
        const t =
          tau >= 0.0
            ? 1.0 / (tau + Math.sqrt(1.0 + tau * tau))
            : -1.0 / (-tau + Math.sqrt(1.0 + tau * tau))
        const c = 1.0 / Math.sqrt(1.0 + t * t)
        const s = t * c
        ar[pOff + p] = app - t * rAbs
        ai[pOff + p] = 0.0
        ar[q * n + q] = aqq + t * rAbs
        ai[q * n + q] = 0.0
        ar[pOff + q] = 0.0
        ai[pOff + q] = 0.0
        ar[q * n + p] = 0.0
        ai[q * n + p] = 0.0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const kOff = k * n
          const akpr = ar[kOff + p]!
          const akpi = ai[kOff + p]!
          const akqr = ar[kOff + q]!
          const akqi = ai[kOff + q]!
          // u_bar * akq = (ur - i ui)(akqr + i akqi)
          const ubaR = ur * akqr + ui * akqi
          const ubaI = ur * akqi - ui * akqr
          // u * akp = (ur + i ui)(akpr + i akpi)
          const uaR = ur * akpr - ui * akpi
          const uaI = ur * akpi + ui * akpr
          const nkpr = c * akpr - s * ubaR
          const nkpi = c * akpi - s * ubaI
          const nkqr = s * uaR + c * akqr
          const nkqi = s * uaI + c * akqi
          ar[kOff + p] = nkpr
          ai[kOff + p] = nkpi
          ar[pOff + k] = nkpr
          ai[pOff + k] = -nkpi
          ar[kOff + q] = nkqr
          ai[kOff + q] = nkqi
          ar[q * n + k] = nkqr
          ai[q * n + k] = -nkqi
        }
        for (let k = 0; k < n; k++) {
          const kOff = k * n
          const vkpr = vr[kOff + p]!
          const vkpi = vi[kOff + p]!
          const vkqr = vr[kOff + q]!
          const vkqi = vi[kOff + q]!
          const ubvR = ur * vkqr + ui * vkqi
          const ubvI = ur * vkqi - ui * vkqr
          const uvR = ur * vkpr - ui * vkpi
          const uvI = ur * vkpi + ui * vkpr
          vr[kOff + p] = c * vkpr - s * ubvR
          vi[kOff + p] = c * vkpi - s * ubvI
          vr[kOff + q] = s * uvR + c * vkqr
          vi[kOff + q] = s * uvI + c * vkqi
        }
      }
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((a, b) => ar[a * n + a]! - ar[b * n + b]!)
  const vals = new Float64Array(n)
  const vecRe = new Float64Array(n * n)
  const vecIm = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const idx = order[k]!
    vals[k] = ar[idx * n + idx]!
    const kOff = k * n
    for (let r = 0; r < n; r++) {
      vecRe[kOff + r] = vr[r * n + idx]!
      vecIm[kOff + r] = vi[r * n + idx]!
    }
  }
  return { vals, vecRe, vecIm }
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
  const inv = makeCMat(n)
  const yr = new Float64Array(n)
  const yi = new Float64Array(n)
  for (let rhsCol = 0; rhsCol < n; rhsCol++) {
    for (let i = 0; i < n; i++) {
      let sr = perm[i] === rhsCol ? 1.0 : 0.0
      let si = 0.0
      const iOff = i * n
      for (let j = 0; j < i; j++) {
        const lr = ar[iOff + j]!
        const li = ai[iOff + j]!
        sr -= lr * yr[j]! - li * yi[j]!
        si -= lr * yi[j]! + li * yr[j]!
      }
      yr[i] = sr
      yi[i] = si
    }
    for (let i = n - 1; i >= 0; i--) {
      let sr = yr[i]!
      let si = yi[i]!
      const iOff = i * n
      for (let j = i + 1; j < n; j++) {
        const ur = ar[iOff + j]!
        const ui = ai[iOff + j]!
        const xr = inv.re[j * n + rhsCol]!
        const xi = inv.im[j * n + rhsCol]!
        sr -= ur * xr - ui * xi
        si -= ur * xi + ui * xr
      }
      const dr = ar[iOff + i]!
      const di = ai[iOff + i]!
      const d2 = dr * dr + di * di
      inv.re[iOff + rhsCol] = (sr * dr + si * di) / d2
      inv.im[iOff + rhsCol] = (si * dr - sr * di) / d2
    }
  }
  const wrapped = ((((phase + PI) % (2.0 * PI)) + 2.0 * PI) % (2.0 * PI)) - PI
  return { logAbs, phase: wrapped, inv }
}

// =================================================================================================
// 2. PART 1: LIVE 4D D_4 NEUBERGER OVERLAP OPERATOR & ATIYAH-SINGER INDEX
// =================================================================================================

function buildDiracGammas4d(): readonly (readonly (readonly C64[])[])[] {
  const zero4 = (): C64[][] =>
    Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C_ZERO))
  const g0 = zero4()
  g0[0]![2] = C_ONE
  g0[1]![3] = C_ONE
  g0[2]![0] = C_ONE
  g0[3]![1] = C_ONE
  const g1 = zero4()
  g1[0]![3] = C_I
  g1[1]![2] = C_I
  g1[2]![1] = { re: 0, im: -1 }
  g1[3]![0] = { re: 0, im: -1 }
  const g2 = zero4()
  g2[0]![3] = C_ONE
  g2[1]![2] = { re: -1, im: 0 }
  g2[2]![1] = { re: -1, im: 0 }
  g2[3]![0] = C_ONE
  const g3 = zero4()
  g3[0]![2] = C_I
  g3[1]![3] = { re: 0, im: -1 }
  g3[2]![0] = { re: 0, im: -1 }
  g3[3]![1] = C_I
  const g5 = zero4()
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

function buildU1ConstantFluxLinks(
  dims: readonly [number, number, number, number],
  m01: number,
  m23: number,
): C64[][] {
  const total = dims[0] * dims[1] * dims[2] * dims[3]
  const f01 = (2.0 * PI * m01) / (dims[0] * dims[1])
  const f23 = (2.0 * PI * m23) / (dims[2] * dims[3])
  const links: C64[][] = new Array(total)
  for (let x0 = 0; x0 < dims[0]; x0++) {
    for (let x1 = 0; x1 < dims[1]; x1++) {
      for (let x2 = 0; x2 < dims[2]; x2++) {
        for (let x3 = 0; x3 < dims[3]; x3++) {
          const idx = ((x0 * dims[1] + x1) * dims[2] + x2) * dims[3] + x3
          const a0 = x0 === dims[0] - 1 ? -f01 * dims[0] * x1 : 0.0
          const a1 = f01 * x0
          const a2 = x2 === dims[2] - 1 ? -f23 * dims[2] * x3 : 0.0
          const a3 = f23 * x2
          links[idx] = [cCis(a0), cCis(a1), cCis(a2), cCis(a3)]
        }
      }
    }
  }
  return links
}

function u1Step(
  torus: D4Torus,
  links: readonly (readonly C64[])[],
  x: readonly [number, number, number, number],
  mu: number,
  step: number,
): C64 {
  if (step > 0) {
    return links[torus.ambientIdx(x[0], x[1], x[2], x[3])]![mu]!
  }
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
  const xa = torus.shift(x, mu, sa)
  const p1 = cMul(u1Step(torus, links, x, mu, sa), u1Step(torus, links, xa, nu, sb))
  const xb = torus.shift(x, nu, sb)
  const p2 = cMul(u1Step(torus, links, x, nu, sb), u1Step(torus, links, xb, mu, sa))
  const sum = cAdd(p1, p2)
  const norm = cAbs(sum)
  return cScale(sum, 1.0 / norm)
}

function buildD4HwU1(
  torus: D4Torus,
  links: readonly (readonly C64[])[],
  rWilson: number,
  m0: number,
  gammas: readonly (readonly (readonly C64[])[])[],
  corruptBackwardSign = false,
): CMat {
  const ns = torus.sites.length
  const n = 4 * ns
  const dw = makeCMat(n)
  const diagVal = 2.0 * rWilson - m0
  for (let i = 0; i < n; i++) dw.re[i * n + i] = diagVal
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    for (const e of D4_ROOTS) {
      const y = torus.shiftVec(x, e)
      const sy = torus.siteIndex(y)
      const u = u1D4Link(torus, links, x, e)
      const bwdFlip = corruptBackwardSign && e[0] < 0 ? -1.0 : 1.0
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          let gdr = 0.0
          let gdi = 0.0
          for (let mu = 0; mu < 4; mu++) {
            const em = e[mu]!
            if (em !== 0) {
              const g = gammas[mu]![a]![b]!
              gdr += g.re * em * bwdFlip
              gdi += g.im * em * bwdFlip
            }
          }
          if (a === b) gdr -= rWilson
          const vr = (gdr * u.re - gdi * u.im) / 12.0
          const vi = (gdr * u.im + gdi * u.re) / 12.0
          const idx = (4 * sx + a) * n + (4 * sy + b)
          dw.re[idx] = dw.re[idx]! + vr
          dw.im[idx] = dw.im[idx]! + vi
        }
      }
    }
  }
  const hw = makeCMat(n)
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 4; a++) {
      const sg = a < 2 ? 1.0 : -1.0
      const row = 4 * s + a
      for (let col = 0; col < n; col++) {
        hw.re[row * n + col] = dw.re[row * n + col]! * sg
        hw.im[row * n + col] = dw.im[row * n + col]! * sg
      }
    }
  }
  return hw
}

export interface OverlapProbeReport {
  readonly hwHermiticityErr: number
  readonly minAbsHwEig: number
  readonly g5HermiticityErr: number
  readonly gwRelationErr: number
  readonly gammaHat5SqErr: number
  readonly modifiedChiralErr: number
  readonly indexTraceVal: number
  readonly indexInteger: number
  readonly zeroModeCount: number
  readonly zeroModeNPlus: number
  readonly zeroModeNMinus: number
  readonly zeroModeChiralityMaxErr: number
}

export function probeD4OverlapInstanton(opts: {
  readonly m01: number
  readonly m23: number
  readonly m0?: number
  readonly corruptSignEig?: boolean
  readonly corruptBackwardSign?: boolean
  readonly resolveZeroModes?: boolean
}): OverlapProbeReport {
  const torus = new D4Torus([4, 2, 4, 2])
  const gammas = buildDiracGammas4d()
  const links = buildU1ConstantFluxLinks([4, 2, 4, 2], opts.m01, opts.m23)
  const hw = buildD4HwU1(torus, links, 1.0, opts.m0 ?? 1.0, gammas, opts.corruptBackwardSign ?? false)
  const n = hw.n
  let hwHermiticityErr = 0.0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      hwHermiticityErr = Math.max(
        hwHermiticityErr,
        Math.hypot(hw.re[i * n + j]! - hw.re[j * n + i]!, hw.im[i * n + j]! + hw.im[j * n + i]!),
      )
    }
  }
  const { vals, vecRe, vecIm } = hermitianJacobi(hw)
  let minAbsHwEig = Infinity
  for (let k = 0; k < n; k++) minAbsHwEig = Math.min(minAbsHwEig, Math.abs(vals[k]!))

  const sMat = makeCMat(n)
  for (let k = 0; k < n; k++) {
    let sk = vals[k]! >= 0 ? 1.0 : -1.0
    if (opts.corruptSignEig && k === 0) sk *= 0.85
    const kOff = k * n
    for (let i = 0; i < n; i++) {
      const vir = vecRe[kOff + i]! * sk
      const vii = vecIm[kOff + i]! * sk
      const iOff = i * n
      for (let j = 0; j < n; j++) {
        const vjr = vecRe[kOff + j]!
        const vji = -vecIm[kOff + j]!
        sMat.re[iOff + j] = sMat.re[iOff + j]! + (vir * vjr - vii * vji)
        sMat.im[iOff + j] = sMat.im[iOff + j]! + (vir * vji + vii * vjr)
      }
    }
  }

  const g5At = (idx: number): number => (idx % 4 < 2 ? 1.0 : -1.0)
  const dOv = makeCMat(n)
  const gHat5 = makeCMat(n)
  for (let i = 0; i < n; i++) {
    const gi = g5At(i)
    const iOff = i * n
    for (let j = 0; j < n; j++) {
      const id = i === j ? 1.0 : 0.0
      const dr = id + gi * sMat.re[iOff + j]!
      const di = gi * sMat.im[iOff + j]!
      dOv.re[iOff + j] = dr
      dOv.im[iOff + j] = di
      gHat5.re[iOff + j] = gi * (id - dr)
      gHat5.im[iOff + j] = -gi * di
    }
  }

  let g5HermiticityErr = 0.0
  for (let i = 0; i < n; i++) {
    const gi = g5At(i)
    for (let j = 0; j < n; j++) {
      const gj = g5At(j)
      const lhsR = dOv.re[j * n + i]!
      const lhsI = -dOv.im[j * n + i]!
      const rhsR = dOv.re[i * n + j]! * gi * gj
      const rhsI = dOv.im[i * n + j]! * gi * gj
      g5HermiticityErr = Math.max(g5HermiticityErr, Math.hypot(lhsR - rhsR, lhsI - rhsI))
    }
  }

  const g5Dov = makeCMat(n)
  for (let i = 0; i < n; i++) {
    const gi = g5At(i)
    for (let j = 0; j < n; j++) {
      g5Dov.re[i * n + j] = dOv.re[i * n + j]! * gi
      g5Dov.im[i * n + j] = dOv.im[i * n + j]! * gi
    }
  }
  const rhsGw = cmatMul(dOv, g5Dov)
  let gwRelationErr = 0.0
  for (let i = 0; i < n; i++) {
    const gi = g5At(i)
    for (let j = 0; j < n; j++) {
      const gj = g5At(j)
      const lhsR = dOv.re[i * n + j]! * (gi + gj)
      const lhsI = dOv.im[i * n + j]! * (gi + gj)
      gwRelationErr = Math.max(
        gwRelationErr,
        Math.hypot(lhsR - rhsGw.re[i * n + j]!, lhsI - rhsGw.im[i * n + j]!),
      )
    }
  }

  const ghSq = cmatMul(gHat5, gHat5)
  let gammaHat5SqErr = 0.0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const id = i === j ? 1.0 : 0.0
      gammaHat5SqErr = Math.max(gammaHat5SqErr, Math.hypot(ghSq.re[i * n + j]! - id, ghSq.im[i * n + j]!))
    }
  }

  const dovGh = cmatMul(dOv, gHat5)
  let modifiedChiralErr = 0.0
  for (let i = 0; i < n; i++) {
    const gi = g5At(i)
    for (let j = 0; j < n; j++) {
      modifiedChiralErr = Math.max(
        modifiedChiralErr,
        Math.hypot(dovGh.re[i * n + j]! + dOv.re[i * n + j]! * gi, dovGh.im[i * n + j]! + dOv.im[i * n + j]! * gi),
      )
    }
  }

  let tr = 0.0
  for (let i = 0; i < n; i++) tr += gHat5.re[i * n + i]! - g5At(i)
  const indexTraceVal = 0.5 * tr

  let zeroModeCount = 0
  let zeroModeNPlus = 0
  let zeroModeNMinus = 0
  let zeroModeChiralityMaxErr = 0.0
  const shouldResolveZeroModes =
    opts.resolveZeroModes ?? !(opts.corruptSignEig || opts.corruptBackwardSign)
  if (shouldResolveZeroModes) {
    // Mirror Rust: collect all zero-mode eigenvectors V_0 of D_ov^dag D_ov (sv < 1e-7),
    // form and diagonalize the Hermitian matrix V_0^dag gamma_5 V_0, and assert every
    // eigenvalue lies within 1e-10 of +-1 with n_+ + n_- == V_0.cols.
    const hSq = cmatMul(cmatDag(dOv), dOv)
    const sqEv = hermitianJacobi(hSq)
    const zeroCols: number[] = []
    for (let k = 0; k < n; k++) {
      const sv = Math.sqrt(Math.max(sqEv.vals[k]!, 0.0))
      if (sv < 1e-7) zeroCols.push(k)
    }
    zeroModeCount = zeroCols.length
    if (zeroModeCount > 0) {
      const m0Sub = zeroModeCount
      const g5Sub = makeCMat(m0Sub)
      for (let a = 0; a < m0Sub; a++) {
        const aOff = zeroCols[a]! * n
        for (let b = a; b < m0Sub; b++) {
          const bOff = zeroCols[b]! * n
          let sr = 0.0
          let si = 0.0
          for (let i = 0; i < n; i++) {
            const gi = g5At(i)
            const ar = sqEv.vecRe[aOff + i]!
            const ai = -sqEv.vecIm[aOff + i]!
            const br = sqEv.vecRe[bOff + i]!
            const bi = sqEv.vecIm[bOff + i]!
            sr += gi * (ar * br - ai * bi)
            si += gi * (ar * bi + ai * br)
          }
          if (a === b) {
            g5Sub.re[a * m0Sub + a] = sr
            g5Sub.im[a * m0Sub + a] = 0.0
          } else {
            g5Sub.re[a * m0Sub + b] = sr
            g5Sub.im[a * m0Sub + b] = si
            g5Sub.re[b * m0Sub + a] = sr
            g5Sub.im[b * m0Sub + a] = -si
          }
        }
      }
      const chirEv = hermitianJacobi(g5Sub)
      for (let k = 0; k < m0Sub; k++) {
        const ce = chirEv.vals[k]!
        const err = Math.min(Math.abs(ce - 1.0), Math.abs(ce + 1.0))
        if (err > zeroModeChiralityMaxErr) zeroModeChiralityMaxErr = err
        if (err >= 1e-10) {
          throw new Error(`Zero-mode chirality eigenvalue ${ce} deviates from +-1 by ${err.toExponential(3)}`)
        }
        if (ce > 0.0) zeroModeNPlus++
        else zeroModeNMinus++
      }
    }
    if (zeroModeNPlus + zeroModeNMinus !== zeroModeCount) {
      throw new Error(
        `Zero-mode chirality count mismatch: ${zeroModeNPlus} + ${zeroModeNMinus} !== ${zeroModeCount}`,
      )
    }
  }

  return {
    hwHermiticityErr,
    minAbsHwEig,
    g5HermiticityErr,
    gwRelationErr,
    gammaHat5SqErr,
    modifiedChiralErr,
    indexTraceVal,
    indexInteger: Math.round(indexTraceVal),
    zeroModeCount,
    zeroModeNPlus,
    zeroModeNMinus,
    zeroModeChiralityMaxErr,
  }
}

// =================================================================================================
// 3. PART 2: LIVE LUSCHER BERRY CURVATURE & BARGMANN PLAQUETTE PHASE (2D + 4D D_4)
// =================================================================================================

function overlapProjectorAndDeriv(
  vals: Float64Array,
  vecRe: Float64Array,
  vecIm: Float64Array,
  dHw: CMat,
  chirality: number,
): { readonly p: CMat; readonly dp: CMat } {
  const n = dHw.n
  const p = makeCMat(n)
  for (let k = 0; k < n; k++) {
    const keep = chirality > 0 ? vals[k]! < 0 : vals[k]! > 0
    if (!keep) continue
    const kOff = k * n
    for (let i = 0; i < n; i++) {
      const vir = vecRe[kOff + i]!
      const vii = vecIm[kOff + i]!
      const iOff = i * n
      for (let j = 0; j < n; j++) {
        const vjr = vecRe[kOff + j]!
        const vji = -vecIm[kOff + j]!
        p.re[iOff + j] = p.re[iOff + j]! + (vir * vjr - vii * vji)
        p.im[iOff + j] = p.im[iOff + j]! + (vir * vji + vii * vjr)
      }
    }
  }

  const tmpR = new Float64Array(n * n)
  const tmpI = new Float64Array(n * n)
  for (let k = 0; k < n; k++) {
    const kOff = k * n
    for (let i = 0; i < n; i++) {
      let sr = 0.0
      let si = 0.0
      const iOff = i * n
      for (let l = 0; l < n; l++) {
        const hr = dHw.re[iOff + l]!
        const hi = dHw.im[iOff + l]!
        const vlr = vecRe[kOff + l]!
        const vli = vecIm[kOff + l]!
        sr += hr * vlr - hi * vli
        si += hr * vli + hi * vlr
      }
      tmpR[i * n + k] = sr
      tmpI[i * n + k] = si
    }
  }

  const signPref = chirality > 0 ? -1.0 : 1.0
  const dmR = new Float64Array(n * n)
  const dmI = new Float64Array(n * n)
  for (let j = 0; j < n; j++) {
    const jOff = j * n
    const posJ = vals[j]! > 0
    for (let k = 0; k < n; k++) {
      if (posJ === (vals[k]! > 0)) continue
      let mr = 0.0
      let mi = 0.0
      for (let i = 0; i < n; i++) {
        const vjr = vecRe[jOff + i]!
        const vji = -vecIm[jOff + i]!
        const tr = tmpR[i * n + k]!
        const ti = tmpI[i * n + k]!
        mr += vjr * tr - vji * ti
        mi += vjr * ti + vji * tr
      }
      const scale = signPref / (Math.abs(vals[j]!) + Math.abs(vals[k]!))
      dmR[j * n + k] = mr * scale
      dmI[j * n + k] = mi * scale
    }
  }

  const vdmR = new Float64Array(n * n)
  const vdmI = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      let sr = 0.0
      let si = 0.0
      for (let j = 0; j < n; j++) {
        const dr = dmR[j * n + k]!
        const di = dmI[j * n + k]!
        if (dr === 0 && di === 0) continue
        const vjr = vecRe[j * n + i]!
        const vji = vecIm[j * n + i]!
        sr += vjr * dr - vji * di
        si += vjr * di + vji * dr
      }
      vdmR[i * n + k] = sr
      vdmI[i * n + k] = si
    }
  }

  const dp = makeCMat(n)
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let l = 0; l < n; l++) {
      let sr = 0.0
      let si = 0.0
      for (let k = 0; k < n; k++) {
        const vr = vdmR[iOff + k]!
        const vi = vdmI[iOff + k]!
        const vkr = vecRe[k * n + l]!
        const vki = -vecIm[k * n + l]!
        sr += vr * vkr - vi * vki
        si += vr * vki + vi * vkr
      }
      dp.re[iOff + l] = sr
      dp.im[iOff + l] = si
    }
  }
  return { p, dp }
}

function luscherBerryCurvature(p: CMat, dsP: CMat, dtP: CMat): { readonly re: number; readonly im: number } {
  const n = p.n
  const ab = cmatMul(dsP, dtP)
  const ba = cmatMul(dtP, dsP)
  let trR = 0.0
  let trI = 0.0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const pr = p.re[i * n + j]!
      const pi = p.im[i * n + j]!
      const cr = ab.re[j * n + i]! - ba.re[j * n + i]!
      const ci = ab.im[j * n + i]! - ba.im[j * n + i]!
      trR += pr * cr - pi * ci
      trI += pr * ci + pi * cr
    }
  }
  return { re: -trI, im: trR }
}

function gaugeOrbitDerivP(p: CMat, alphaDiag: Float64Array, charge: number): CMat {
  const n = p.n
  const out = makeCMat(n)
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let j = 0; j < n; j++) {
      const diff = charge * (alphaDiag[i]! - alphaDiag[j]!)
      if (diff !== 0) {
        out.re[iOff + j] = -diff * p.im[iOff + j]!
        out.im[iOff + j] = diff * p.re[iOff + j]!
      }
    }
  }
  return out
}

function build2dHwU1(
  l: number,
  charge: number,
  sGauge: number,
  tPhys: number,
): { readonly hw: CMat; readonly dHwDt: CMat; readonly alphaDiag: Float64Array } {
  const ns = l * l
  const n = 2 * ns
  const rW = 1.0
  const m0 = 1.0
  const alphaDiag = new Float64Array(n)
  for (let x0 = 0; x0 < l; x0++) {
    const av = Math.cos((2.0 * PI * x0) / l)
    for (let x1 = 0; x1 < l; x1++) {
      const s = x0 * l + x1
      alphaDiag[2 * s] = av
      alphaDiag[2 * s + 1] = av
    }
  }
  const g0: readonly (readonly C64[])[] = [[C_ZERO, C_ONE], [C_ONE, C_ZERO]]
  const g1: readonly (readonly C64[])[] = [[C_ZERO, { re: 0, im: -1 }], [C_I, C_ZERO]]
  const dw = makeCMat(n)
  for (let i = 0; i < n; i++) dw.re[i * n + i] = 2.0 * rW - m0
  const dHwDt = makeCMat(n)

  for (let x0 = 0; x0 < l; x0++) {
    const th0 = (2.0 * PI * x0) / l
    const ax = Math.cos(th0)
    const sin0 = Math.sin(th0)
    const x0p = (x0 + 1) % l
    const ap0 = Math.cos((2.0 * PI * x0p) / l)
    const u0 = cCis(charge * sGauge * (ax - ap0))
    const u1 = cCis(charge * tPhys * sin0)
    const du1 = cScale(cMul(C_I, u1), charge * sin0)
    const du1c = cConj(du1)
    for (let x1 = 0; x1 < l; x1++) {
      const s = x0 * l + x1
      const sp0 = x0p * l + x1
      const sp1 = x0 * l + ((x1 + 1) % l)
      for (let a = 0; a < 2; a++) {
        const sg = a === 0 ? 1.0 : -1.0
        for (let b = 0; b < 2; b++) {
          const id = a === b ? C_ONE : C_ZERO
          const mp0 = cMul(cScale(cSub(g0[a]![b]!, cScale(id, rW)), 0.5), u0)
          const mm0 = cMul(cScale(cSub(cScale(g0[a]![b]!, -1.0), cScale(id, rW)), 0.5), cConj(u0))
          const idx1 = (2 * s + a) * n + (2 * sp0 + b)
          const idx2 = (2 * sp0 + a) * n + (2 * s + b)
          dw.re[idx1] = dw.re[idx1]! + mp0.re
          dw.im[idx1] = dw.im[idx1]! + mp0.im
          dw.re[idx2] = dw.re[idx2]! + mm0.re
          dw.im[idx2] = dw.im[idx2]! + mm0.im

          const mp1 = cMul(cScale(cSub(g1[a]![b]!, cScale(id, rW)), 0.5), u1)
          const mm1 = cMul(cScale(cSub(cScale(g1[a]![b]!, -1.0), cScale(id, rW)), 0.5), cConj(u1))
          const idx3 = (2 * s + a) * n + (2 * sp1 + b)
          const idx4 = (2 * sp1 + a) * n + (2 * s + b)
          dw.re[idx3] = dw.re[idx3]! + mp1.re
          dw.im[idx3] = dw.im[idx3]! + mp1.im
          dw.re[idx4] = dw.re[idx4]! + mm1.re
          dw.im[idx4] = dw.im[idx4]! + mm1.im

          const dmp = cMul(cScale(cSub(g1[a]![b]!, cScale(id, rW)), 0.5 * sg), du1)
          const dmm = cMul(cScale(cSub(cScale(g1[a]![b]!, -1.0), cScale(id, rW)), 0.5 * sg), du1c)
          dHwDt.re[idx3] = dHwDt.re[idx3]! + dmp.re
          dHwDt.im[idx3] = dHwDt.im[idx3]! + dmp.im
          dHwDt.re[idx4] = dHwDt.re[idx4]! + dmm.re
          dHwDt.im[idx4] = dHwDt.im[idx4]! + dmm.im
        }
      }
    }
  }
  const hw = makeCMat(n)
  for (let s = 0; s < ns; s++) {
    for (let a = 0; a < 2; a++) {
      const sg = a === 0 ? 1.0 : -1.0
      const row = 2 * s + a
      for (let col = 0; col < n; col++) {
        hw.re[row * n + col] = dw.re[row * n + col]! * sg
        hw.im[row * n + col] = dw.im[row * n + col]! * sg
      }
    }
  }
  return { hw, dHwDt, alphaDiag }
}

export function probeLuscher2dSet(
  species: readonly (readonly [number, number])[],
  l = 4,
  reverseBargmannLoop = false,
): { readonly berryRe: number; readonly bargmannCurv: number } {
  let totRe = 0.0
  let totBarg = 0.0
  const delta = 1e-3
  for (const [chi, qInt] of species) {
    if (qInt === 0) continue
    const { hw, dHwDt, alphaDiag } = build2dHwU1(l, qInt, 0.0, 0.0)
    const n = hw.n
    const e00 = hermitianJacobi(hw)
    const { p, dp: dtP } = overlapProjectorAndDeriv(e00.vals, e00.vecRe, e00.vecIm, dHwDt, chi)
    const dsP = gaugeOrbitDerivP(p, alphaDiag, qInt)
    totRe += luscherBerryCurvature(p, dsP, dtP).re

    const e10 = hermitianJacobi(build2dHwU1(l, qInt, delta, 0.0).hw)
    const e11 = hermitianJacobi(build2dHwU1(l, qInt, delta, delta).hw)
    const e01 = hermitianJacobi(build2dHwU1(l, qInt, 0.0, delta).hw)
    const extract = (ev: { vals: Float64Array; vecRe: Float64Array; vecIm: Float64Array }) => {
      const cols: number[] = []
      for (let k = 0; k < n; k++) {
        if (chi > 0 ? ev.vals[k]! < 0 : ev.vals[k]! > 0) cols.push(k)
      }
      return { ev, cols }
    }
    const b00 = extract(e00)
    const b10 = extract(e10)
    const b11 = extract(e11)
    const b01 = extract(e01)
    const k = b00.cols.length
    const ov = (
      a: ReturnType<typeof extract>,
      b: ReturnType<typeof extract>,
    ): CMat => {
      const m = makeCMat(k)
      for (let i = 0; i < k; i++) {
        const ci = a.cols[i]! * n
        for (let j = 0; j < k; j++) {
          const cj = b.cols[j]! * n
          let sr = 0.0
          let si = 0.0
          for (let r = 0; r < n; r++) {
            const ar = a.ev.vecRe[ci + r]!
            const ai = -a.ev.vecIm[ci + r]!
            const br = b.ev.vecRe[cj + r]!
            const bi = b.ev.vecIm[cj + r]!
            sr += ar * br - ai * bi
            si += ar * bi + ai * br
          }
          m.re[i * k + j] = sr
          m.im[i * k + j] = si
        }
      }
      return m
    }
    const loopMat = reverseBargmannLoop
      ? cmatMul(cmatMul(ov(b00, b01), ov(b01, b11)), cmatMul(ov(b11, b10), ov(b10, b00)))
      : cmatMul(cmatMul(ov(b00, b10), ov(b10, b11)), cmatMul(ov(b11, b01), ov(b01, b00)))
    const { phase } = complexLuLogDet(loopMat)
    totBarg += -phase / (delta * delta)
  }
  return { berryRe: totRe, bargmannCurv: totBarg }
}

const jacobi4dThetaCache = new Map<
  string,
  { readonly vals: Float64Array; readonly vecRe: Float64Array; readonly vecIm: Float64Array }
>()

function eval4dD4BerrySingle(
  torus: D4Torus,
  gammas: readonly (readonly (readonly C64[])[])[],
  chi: number,
  q: number,
  epsBg: number,
): number {
  const ns = torus.sites.length
  const n = 4 * ns
  const alphaDiag = new Float64Array(n)
  for (let sx = 0; sx < ns; sx++) {
    const x = torus.sites[sx]!
    const av =
      Math.cos((2.0 * PI * x[0]) / torus.dims[0]) * Math.cos((2.0 * PI * x[2]) / torus.dims[2])
    for (let a = 0; a < 4; a++) alphaDiag[4 * sx + a] = av
  }

  const buildHwT = (tVal: number): CMat => {
    const total = torus.dims[0] * torus.dims[1] * torus.dims[2] * torus.dims[3]
    const links: C64[][] = new Array(total)
    for (let x0 = 0; x0 < torus.dims[0]; x0++) {
      const sin0 = Math.sin((2.0 * PI * x0) / torus.dims[0])
      for (let x1 = 0; x1 < torus.dims[1]; x1++) {
        for (let x2 = 0; x2 < torus.dims[2]; x2++) {
          const sin2 = Math.sin((2.0 * PI * x2) / torus.dims[2])
          for (let x3 = 0; x3 < torus.dims[3]; x3++) {
            const idx = torus.ambientIdx(x0, x1, x2, x3)
            links[idx] = [C_ONE, cCis(q * tVal * sin0), C_ONE, cCis(q * epsBg * sin2)]
          }
        }
      }
    }
    return buildD4HwU1(torus, links, 1.0, 1.0, gammas)
  }

  const ht = 1e-3 / Math.max(Math.abs(q), 1.0)
  const hwp1 = buildHwT(ht)
  const hwm1 = buildHwT(-ht)
  const hwp2 = buildHwT(0.5 * ht)
  const hwm2 = buildHwT(-0.5 * ht)
  const dHwDt = makeCMat(n)
  for (let i = 0; i < n * n; i++) {
    const d1r = (hwp1.re[i]! - hwm1.re[i]!) / (2.0 * ht)
    const d1i = (hwp1.im[i]! - hwm1.im[i]!) / (2.0 * ht)
    const d2r = (hwp2.re[i]! - hwm2.re[i]!) / ht
    const d2i = (hwp2.im[i]! - hwm2.im[i]!) / ht
    dHwDt.re[i] = (4.0 * d2r - d1r) / 3.0
    dHwDt.im[i] = (4.0 * d2i - d1i) / 3.0
  }

  const thetaKey = (q * epsBg).toFixed(12)
  let ev = jacobi4dThetaCache.get(thetaKey)
  if (ev === undefined) {
    ev = hermitianJacobi(buildHwT(0.0))
    jacobi4dThetaCache.set(thetaKey, ev)
  }
  const { p, dp: dtP } = overlapProjectorAndDeriv(ev.vals, ev.vecRe, ev.vecIm, dHwDt, chi)
  const dsP = gaugeOrbitDerivP(p, alphaDiag, q)
  return luscherBerryCurvature(p, dsP, dtP).re
}

export function probeLuscher4dCocycleSet(
  species: readonly (readonly [number, number, number, number])[],
  cache?: Map<string, number>,
): number {
  const torus = new D4Torus([4, 2, 4, 2])
  const gammas = buildDiracGammas4d()
  const cocCache = cache ?? new Map<string, number>()
  const theta0 = 0.04
  let tot = 0.0
  for (const [chi, qn, qd, mult] of species) {
    if (qn === 0) continue
    const qf = qn / qd
    const key = `${chi}:${qn}:${qd}`
    let coc = cocCache.get(key)
    if (coc === undefined) {
      const h1 = theta0 / Math.abs(qf)
      const h2 = 0.5 * h1
      const h3 = 0.25 * h1
      const fp1 = eval4dD4BerrySingle(torus, gammas, chi, qf, h1)
      const fm1 = eval4dD4BerrySingle(torus, gammas, chi, qf, -h1)
      const fp2 = eval4dD4BerrySingle(torus, gammas, chi, qf, h2)
      const fm2 = eval4dD4BerrySingle(torus, gammas, chi, qf, -h2)
      const fp3 = eval4dD4BerrySingle(torus, gammas, chi, qf, h3)
      const fm3 = eval4dD4BerrySingle(torus, gammas, chi, qf, -h3)
      const d1 = (fp1 - fm1) / (2.0 * h1)
      const d2 = (fp2 - fm2) / (2.0 * h2)
      const d3 = (fp3 - fm3) / (2.0 * h3)
      const r12 = (4.0 * d2 - d1) / 3.0
      const r23 = (4.0 * d3 - d2) / 3.0
      coc = (16.0 * r23 - r12) / 15.0
      cocCache.set(key, coc)
    }
    tot += mult * coc
  }
  return tot
}

// =================================================================================================
// 4. PART 3: SIMULTANEOUSLY DYNAMICALLY GAUGED SU(2) x Spin(7) SMG HMC ENGINE (4x4 MICRO-BENCHMARK)
// =================================================================================================

interface Quat {
  readonly a0: number
  readonly a1: number
  readonly a2: number
  readonly a3: number
}

function qNormalize(q: Quat): Quat {
  const n = Math.sqrt(q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3)
  return { a0: q.a0 / n, a1: q.a1 / n, a2: q.a2 / n, a3: q.a3 / n }
}
function qConj(q: Quat): Quat {
  return { a0: q.a0, a1: -q.a1, a2: -q.a2, a3: -q.a3 }
}
function qAdd(a: Quat, b: Quat): Quat {
  return { a0: a.a0 + b.a0, a1: a.a1 + b.a1, a2: a.a2 + b.a2, a3: a.a3 + b.a3 }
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
function qSample(rng: SplitMix64): Quat {
  return qNormalize({
    a0: rng.nextNormal(),
    a1: rng.nextNormal(),
    a2: rng.nextNormal(),
    a3: rng.nextNormal(),
  })
}

type Mat2 = readonly [readonly [C64, C64], readonly [C64, C64]]
function qToMat2(q: Quat): Mat2 {
  return [
    [{ re: q.a0, im: q.a3 }, { re: q.a2, im: q.a1 }],
    [{ re: -q.a2, im: q.a1 }, { re: q.a0, im: -q.a3 }],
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
function dot8(a: Float64Array, b: Float64Array): number {
  let s = 0.0
  for (let i = 0; i < 8; i++) s += a[i]! * b[i]!
  return s
}

function buildOctGammas(): readonly Float64Array[] {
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
    const m = new Float64Array(64)
    for (const [i, j] of pairs) {
      m[i * 8 + j] = 1.0
      m[j * 8 + i] = -1.0
    }
    return m
  })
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

interface Smg4x4Cfg {
  links: Quat[]
  rotors: Float64Array[]
}

function l4Fwd(site: number, mu: number): readonly [number, number] {
  const x = site % 4
  const t = Math.floor(site / 4)
  if (mu === 0) return [t * 4 + ((x + 1) % 4), 1.0]
  return [((t + 1) % 4) * 4 + x, t === 3 ? -1.0 : 1.0]
}
function l4Bwd(site: number, mu: number): readonly [number, number] {
  const x = site % 4
  const t = Math.floor(site / 4)
  if (mu === 0) return [t * 4 + ((x + 3) % 4), 1.0]
  return [((t + 3) % 4) * 4 + x, t === 0 ? -1.0 : 1.0]
}
function l4Eta(site: number, mu: number): number {
  return mu === 0 ? 1.0 : (site % 4) % 2 === 0 ? 1.0 : -1.0
}
function l4Eps(site: number): number {
  return ((site % 4) + Math.floor(site / 4)) % 2 === 0 ? 1.0 : -1.0
}

function l4RandomCfg(rng: SplitMix64): Smg4x4Cfg {
  const links: Quat[] = []
  for (let i = 0; i < 32; i++) links.push(qSample(rng))
  const rotors: Float64Array[] = []
  for (let x = 0; x < 16; x++) {
    const v = new Float64Array(8)
    let n2 = 0.0
    for (let a = 0; a < 8; a++) {
      const r = rng.nextNormal()
      v[a] = r
      n2 += r * r
    }
    const inv = 1.0 / Math.sqrt(n2)
    for (let a = 0; a < 8; a++) v[a] = v[a]! * inv
    rotors.push(v)
  }
  return { links, rotors }
}

function l4GaugeActionAndPlaq(cfg: Smg4x4Cfg, betaG: number): { readonly sg: number; readonly plaq: number } {
  let sum = 0.0
  for (let x = 0; x < 16; x++) {
    const [x0] = l4Fwd(x, 0)
    const [x1] = l4Fwd(x, 1)
    const p = qMul(qMul(cfg.links[x * 2]!, cfg.links[x0 * 2 + 1]!), qMul(qConj(cfg.links[x1 * 2]!), qConj(cfg.links[x * 2 + 1]!)))
    sum += p.a0
  }
  return { sg: -betaG * sum, plaq: sum / 16.0 }
}

function l4GaugeStaple(cfg: Smg4x4Cfg, x: number, mu: number): Quat {
  const nu = 1 - mu
  const [xMu] = l4Fwd(x, mu)
  const [xNu] = l4Fwd(x, nu)
  const fwdSt = qMul(qMul(cfg.links[xMu * 2 + nu]!, qConj(cfg.links[xNu * 2 + mu]!)), qConj(cfg.links[x * 2 + nu]!))
  const [xMnu] = l4Bwd(x, nu)
  const [xMuMnu] = l4Bwd(xMu, nu)
  const bwdSt = qMul(qMul(qConj(cfg.links[xMuMnu * 2 + nu]!), qConj(cfg.links[xMnu * 2 + mu]!)), cfg.links[xMnu * 2 + nu]!)
  return qAdd(fwdSt, bwdSt)
}

function l4EvalFermionExact(
  cfg: Smg4x4Cfg,
  gSmg: number,
  mBreak: number,
  gammas: readonly Float64Array[],
  needFullInv: boolean,
  u2TwistTheta = 0.0,
): { readonly logAbsDet: number; readonly phase: number; readonly invFull: CMat | null } {
  const evens: number[] = []
  const odds: number[] = []
  const local = new Int32Array(16)
  for (let s = 0; s < 16; s++) {
    if (l4Eps(s) > 0) {
      local[s] = evens.length
      evens.push(s)
    } else {
      local[s] = odds.length
      odds.push(s)
    }
  }
  const nd = 128
  const aEvenInv: Float64Array[] = []
  let logDetEe = 0.0
  for (const xe of evens) {
    const { inv, logAbs } = invertReal8x8(buildSiteYukawa(cfg.rotors[xe]!, l4Eps(xe), gSmg, mBreak, gammas))
    aEvenInv.push(inv)
    logDetEe += 2.0 * logAbs
  }
  const schur = makeCMat(nd)
  for (let io = 0; io < 8; io++) {
    const xo = odds[io]!
    const ao = buildSiteYukawa(cfg.rotors[xo]!, l4Eps(xo), gSmg, mBreak, gammas)
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = ao[f1 * 8 + f2]!
          if (v !== 0) schur.re[(io * 16 + c * 8 + f1) * nd + (io * 16 + c * 8 + f2)] = v
        }
      }
    }
  }
  const twistF = cCis(u2TwistTheta)
  const twistB = cConj(twistF)
  const applyTwist = (m: Mat2, ph: C64): Mat2 => [
    [cMul(m[0][0], ph), cMul(m[0][1], ph)],
    [cMul(m[1][0], ph), cMul(m[1][1], ph)],
  ]

  const keoByE: Array<Array<readonly [number, Mat2]>> = Array.from({ length: 8 }, () => [])
  const koeByE: Array<Array<readonly [number, Mat2]>> = Array.from({ length: 8 }, () => [])
  for (let ie = 0; ie < 8; ie++) {
    const xe = evens[ie]!
    for (let mu = 0; mu < 2; mu++) {
      const etaE = l4Eta(xe, mu)
      const [yo, bcF] = l4Fwd(xe, mu)
      const ioF = local[yo]!
      const coefF = 0.5 * etaE * bcF
      const uf = u2TwistTheta !== 0 && mu === 1 ? applyTwist(qToMat2(cfg.links[xe * 2 + mu]!), twistF) : qToMat2(cfg.links[xe * 2 + mu]!)
      const ufd = u2TwistTheta !== 0 && mu === 1 ? applyTwist(qToMat2(qConj(cfg.links[xe * 2 + mu]!)), twistB) : qToMat2(qConj(cfg.links[xe * 2 + mu]!))
      keoByE[ie]!.push([ioF, mat2Scale(uf, coefF)])
      koeByE[ie]!.push([ioF, mat2Scale(ufd, -coefF)])

      const [yoB, bcB] = l4Bwd(xe, mu)
      const ioB = local[yoB]!
      const coefB = 0.5 * l4Eta(yoB, mu) * bcB
      const ub = u2TwistTheta !== 0 && mu === 1 ? applyTwist(qToMat2(cfg.links[yoB * 2 + mu]!), twistF) : qToMat2(cfg.links[yoB * 2 + mu]!)
      const ubd = u2TwistTheta !== 0 && mu === 1 ? applyTwist(qToMat2(qConj(cfg.links[yoB * 2 + mu]!)), twistB) : qToMat2(qConj(cfg.links[yoB * 2 + mu]!))
      keoByE[ie]!.push([ioB, mat2Scale(ubd, -coefB)])
      koeByE[ie]!.push([ioB, mat2Scale(ub, coefB)])
    }
    const invE = aEvenInv[ie]!
    for (const [io1, moe] of koeByE[ie]!) {
      for (const [io2, meo] of keoByE[ie]!) {
        const prod = mat2Mul(moe, meo)
        for (let c1 = 0; c1 < 2; c1++) {
          for (let c2 = 0; c2 < 2; c2++) {
            const pc = prod[c1]![c2]!
            if (pc.re === 0 && pc.im === 0) continue
            for (let f1 = 0; f1 < 8; f1++) {
              for (let f2 = 0; f2 < 8; f2++) {
                const ainv = invE[f1 * 8 + f2]!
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

  if (!needFullInv) {
    const { logAbs, phase } = complexLuLogDet(schur)
    return { logAbsDet: logDetEe + logAbs, phase, invFull: null }
  }

  const { logAbs, phase, inv: sInv } = complexLuLogDetAndInv(schur)
  const dim = 256
  const invFull = makeCMat(dim)
  for (let io1 = 0; io1 < 8; io1++) {
    const xo1 = odds[io1]!
    for (let io2 = 0; io2 < 8; io2++) {
      const xo2 = odds[io2]!
      for (let i1 = 0; i1 < 16; i1++) {
        for (let i2 = 0; i2 < 16; i2++) {
          invFull.re[(xo1 * 16 + i1) * dim + (xo2 * 16 + i2)] = sInv.re[(io1 * 16 + i1) * nd + (io2 * 16 + i2)]!
          invFull.im[(xo1 * 16 + i1) * dim + (xo2 * 16 + i2)] = sInv.im[(io1 * 16 + i1) * nd + (io2 * 16 + i2)]!
        }
      }
    }
  }

  const gEo = makeCMat(nd)
  for (let ie = 0; ie < 8; ie++) {
    const invE = aEvenInv[ie]!
    const tmpR = new Float64Array(16 * nd)
    const tmpI = new Float64Array(16 * nd)
    for (const [ioNb, m2] of keoByE[ie]!) {
      for (let c1 = 0; c1 < 2; c1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          const w = m2[c1]![c2]!
          if (w.re === 0 && w.im === 0) continue
          for (let f = 0; f < 8; f++) {
            const sOff = (ioNb * 16 + c2 * 8 + f) * nd
            const tOff = (c1 * 8 + f) * nd
            for (let col = 0; col < nd; col++) {
              const sr = sInv.re[sOff + col]!
              const si = sInv.im[sOff + col]!
              tmpR[tOff + col] = tmpR[tOff + col]! + (w.re * sr - w.im * si)
              tmpI[tOff + col] = tmpI[tOff + col]! + (w.re * si + w.im * sr)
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
            gEo.re[dOff + col] = gEo.re[dOff + col]! + tmpR[tOff + col]! * ainv
            gEo.im[dOff + col] = gEo.im[dOff + col]! + tmpI[tOff + col]! * ainv
          }
        }
      }
    }
  }
  for (let ie = 0; ie < 8; ie++) {
    const xe = evens[ie]!
    for (let io = 0; io < 8; io++) {
      const xo = odds[io]!
      for (let i1 = 0; i1 < 16; i1++) {
        for (let i2 = 0; i2 < 16; i2++) {
          invFull.re[(xe * 16 + i1) * dim + (xo * 16 + i2)] = gEo.re[(ie * 16 + i1) * nd + (io * 16 + i2)]!
          invFull.im[(xe * 16 + i1) * dim + (xo * 16 + i2)] = gEo.im[(ie * 16 + i1) * nd + (io * 16 + i2)]!
        }
      }
    }
  }

  for (let ie = 0; ie < 8; ie++) {
    const xe = evens[ie]!
    const invE = aEvenInv[ie]!
    const sKoeR = new Float64Array(nd * 16)
    const sKoeI = new Float64Array(nd * 16)
    const gKoeR = new Float64Array(nd * 16)
    const gKoeI = new Float64Array(nd * 16)
    for (const [ioNb, m2] of koeByE[ie]!) {
      for (let r = 0; r < nd; r++) {
        for (let c2 = 0; c2 < 2; c2++) {
          for (let f = 0; f < 8; f++) {
            let asr = 0.0
            let asi = 0.0
            let agr = 0.0
            let agi = 0.0
            for (let c1 = 0; c1 < 2; c1++) {
              const w = m2[c1]![c2]!
              if (w.re === 0 && w.im === 0) continue
              const cIdx = ioNb * 16 + c1 * 8 + f
              const sr = sInv.re[r * nd + cIdx]!
              const si = sInv.im[r * nd + cIdx]!
              const gr = gEo.re[r * nd + cIdx]!
              const gi = gEo.im[r * nd + cIdx]!
              asr += sr * w.re - si * w.im
              asi += sr * w.im + si * w.re
              agr += gr * w.re - gi * w.im
              agi += gr * w.im + gi * w.re
            }
            const oIdx = r * 16 + c2 * 8 + f
            sKoeR[oIdx] = sKoeR[oIdx]! + asr
            sKoeI[oIdx] = sKoeI[oIdx]! + asi
            gKoeR[oIdx] = gKoeR[oIdx]! + agr
            gKoeI[oIdx] = gKoeI[oIdx]! + agi
          }
        }
      }
    }
    for (let ioR = 0; ioR < 8; ioR++) {
      const xoR = odds[ioR]!
      for (let i1 = 0; i1 < 16; i1++) {
        const r = ioR * 16 + i1
        for (let c = 0; c < 2; c++) {
          for (let f2 = 0; f2 < 8; f2++) {
            let ar = 0.0
            let ai = 0.0
            for (let f1 = 0; f1 < 8; f1++) {
              const ainv = -invE[f1 * 8 + f2]!
              if (ainv !== 0) {
                ar += sKoeR[r * 16 + c * 8 + f1]! * ainv
                ai += sKoeI[r * 16 + c * 8 + f1]! * ainv
              }
            }
            invFull.re[(xoR * 16 + i1) * dim + (xe * 16 + c * 8 + f2)] = ar
            invFull.im[(xoR * 16 + i1) * dim + (xe * 16 + c * 8 + f2)] = ai
          }
        }
      }
    }
    for (let ieR = 0; ieR < 8; ieR++) {
      const xeR = evens[ieR]!
      for (let i1 = 0; i1 < 16; i1++) {
        const r = ieR * 16 + i1
        for (let c = 0; c < 2; c++) {
          for (let f2 = 0; f2 < 8; f2++) {
            let ar = ieR === ie && Math.floor(i1 / 8) === c ? invE[(i1 % 8) * 8 + f2]! : 0.0
            let ai = 0.0
            for (let f1 = 0; f1 < 8; f1++) {
              const ainv = -invE[f1 * 8 + f2]!
              if (ainv !== 0) {
                ar += gKoeR[r * 16 + c * 8 + f1]! * ainv
                ai += gKoeI[r * 16 + c * 8 + f1]! * ainv
              }
            }
            invFull.re[(xeR * 16 + i1) * dim + (xe * 16 + c * 8 + f2)] = ar
            invFull.im[(xeR * 16 + i1) * dim + (xe * 16 + c * 8 + f2)] = ai
          }
        }
      }
    }
  }
  return { logAbsDet: logDetEe + logAbs, phase, invFull }
}

function l4ComputeForces(
  cfg: Smg4x4Cfg,
  betaG: number,
  gSmg: number,
  gammas: readonly Float64Array[],
  opts?: { readonly flipGaugeFermion?: boolean; readonly flipRotorFermion?: boolean },
): { readonly gForce: [number, number, number][]; readonly rForce: Float64Array[] } {
  const gForce: [number, number, number][] = Array.from({ length: 32 }, () => [0, 0, 0])
  const rForce: Float64Array[] = Array.from({ length: 16 }, () => new Float64Array(8))
  for (let x = 0; x < 16; x++) {
    for (let mu = 0; mu < 2; mu++) {
      const st = l4GaugeStaple(cfg, x, mu)
      const uv = qToMat2(qMul(cfg.links[x * 2 + mu]!, st))
      const gf = gForce[x * 2 + mu]!
      gf[0] = 0.5 * betaG * reTrISigma(0, uv)
      gf[1] = 0.5 * betaG * reTrISigma(1, uv)
      gf[2] = 0.5 * betaG * reTrISigma(2, uv)
    }
  }
  const fev = l4EvalFermionExact(cfg, gSmg, 0.0, gammas, true)
  const inv = fev.invFull!
  const dim = inv.n
  const gSign = opts?.flipGaugeFermion ? -1.0 : 1.0
  const rSign = opts?.flipRotorFermion ? -1.0 : 1.0
  for (let x = 0; x < 16; x++) {
    for (let mu = 0; mu < 2; mu++) {
      const [y, bc] = l4Fwd(x, mu)
      const coef = 0.5 * l4Eta(x, mu) * bc * gSign
      const u = qToMat2(cfg.links[x * 2 + mu]!)
      const ud = qToMat2(qConj(cfg.links[x * 2 + mu]!))
      let s00 = C_ZERO
      let s01 = C_ZERO
      let s10 = C_ZERO
      let s11 = C_ZERO
      let t00 = C_ZERO
      let t01 = C_ZERO
      let t10 = C_ZERO
      let t11 = C_ZERO
      for (let f = 0; f < 8; f++) {
        const y0 = (y * 16 + f) * dim
        const y1 = (y * 16 + 8 + f) * dim
        const x0 = x * 16 + f
        const x1 = x * 16 + 8 + f
        s00 = cAdd(s00, { re: inv.re[y0 + x0]!, im: inv.im[y0 + x0]! })
        s01 = cAdd(s01, { re: inv.re[y0 + x1]!, im: inv.im[y0 + x1]! })
        s10 = cAdd(s10, { re: inv.re[y1 + x0]!, im: inv.im[y1 + x0]! })
        s11 = cAdd(s11, { re: inv.re[y1 + x1]!, im: inv.im[y1 + x1]! })

        const rx0 = (x * 16 + f) * dim
        const rx1 = (x * 16 + 8 + f) * dim
        const cy0 = y * 16 + f
        const cy1 = y * 16 + 8 + f
        t00 = cAdd(t00, { re: inv.re[rx0 + cy0]!, im: inv.im[rx0 + cy0]! })
        t01 = cAdd(t01, { re: inv.re[rx0 + cy1]!, im: inv.im[rx0 + cy1]! })
        t10 = cAdd(t10, { re: inv.re[rx1 + cy0]!, im: inv.im[rx1 + cy0]! })
        t11 = cAdd(t11, { re: inv.re[rx1 + cy1]!, im: inv.im[rx1 + cy1]! })
      }
      const w = mat2Add(mat2Mul(u, [[s00, s01], [s10, s11]]), mat2Mul([[t00, t01], [t10, t11]], ud))
      const gf = gForce[x * 2 + mu]!
      gf[0] += coef * reTrISigma(0, w)
      gf[1] += coef * reTrISigma(1, w)
      gf[2] += coef * reTrISigma(2, w)
    }
  }
  for (let x = 0; x < 16; x++) {
    const epsX = l4Eps(x)
    const gLoc = new Float64Array(64)
    for (let c = 0; c < 2; c++) {
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          gLoc[f1 * 8 + f2] = gLoc[f1 * 8 + f2]! + inv.re[(x * 16 + c * 8 + f1) * dim + (x * 16 + c * 8 + f2)]!
        }
      }
    }
    let trId = 0.0
    for (let f = 0; f < 8; f++) trId += gLoc[f * 8 + f]!
    rForce[x]![0] = rSign * gSmg * trId
    for (let m = 0; m < 7; m++) {
      const gm = gammas[m]!
      let trGm = 0.0
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const v = gm[f2 * 8 + f1]!
          if (v !== 0) trGm += gLoc[f1 * 8 + f2]! * v
        }
      }
      rForce[x]![m + 1] = rSign * gSmg * epsX * trGm
    }
    const proj = dot8(rForce[x]!, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) rForce[x]![a] = rForce[x]![a]! - proj * cfg.rotors[x]![a]!
  }
  return { gForce, rForce }
}

function l4Leapfrog(
  cfg: Smg4x4Cfg,
  pG: [number, number, number][],
  pR: Float64Array[],
  betaG: number,
  gSmg: number,
  gammas: readonly Float64Array[],
  dt: number,
  nSteps: number,
  corruptEuler = false,
): void {
  let { gForce, rForce } = l4ComputeForces(cfg, betaG, gSmg, gammas)
  for (let step = 0; step < nSteps; step++) {
    const kickDt = corruptEuler ? dt : step === 0 ? 0.5 * dt : dt
    for (let i = 0; i < 32; i++) {
      pG[i]![0] += kickDt * gForce[i]![0]
      pG[i]![1] += kickDt * gForce[i]![1]
      pG[i]![2] += kickDt * gForce[i]![2]
    }
    for (let x = 0; x < 16; x++) {
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! + kickDt * rForce[x]![a]!
      const d = dot8(pR[x]!, cfg.rotors[x]!)
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! - d * cfg.rotors[x]![a]!
    }
    for (let i = 0; i < 32; i++) {
      cfg.links[i] = qNormalize(qMul(qFromExp(dt * pG[i]![0], dt * pG[i]![1], dt * pG[i]![2]), cfg.links[i]!))
    }
    for (let x = 0; x < 16; x++) {
      const speed = Math.sqrt(dot8(pR[x]!, pR[x]!))
      if (speed > 1e-14) {
        const th = speed * dt
        const c = Math.cos(th)
        const s = Math.sin(th)
        const phi0 = new Float64Array(cfg.rotors[x]!)
        const u = new Float64Array(8)
        for (let a = 0; a < 8; a++) u[a] = pR[x]![a]! / speed
        const phi1 = new Float64Array(8)
        const pr1 = new Float64Array(8)
        for (let a = 0; a < 8; a++) {
          phi1[a] = c * phi0[a]! + s * u[a]!
          pr1[a] = speed * (-s * phi0[a]! + c * u[a]!)
        }
        const n1 = Math.sqrt(dot8(phi1, phi1))
        for (let a = 0; a < 8; a++) phi1[a] = phi1[a]! / n1
        const d1 = dot8(pr1, phi1)
        for (let a = 0; a < 8; a++) pr1[a] = pr1[a]! - d1 * phi1[a]!
        cfg.rotors[x] = phi1
        pR[x] = pr1
      }
    }
    const next = l4ComputeForces(cfg, betaG, gSmg, gammas)
    gForce = next.gForce
    rForce = next.rForce
  }
  if (!corruptEuler) {
    for (let i = 0; i < 32; i++) {
      pG[i]![0] += 0.5 * dt * gForce[i]![0]
      pG[i]![1] += 0.5 * dt * gForce[i]![1]
      pG[i]![2] += 0.5 * dt * gForce[i]![2]
    }
    for (let x = 0; x < 16; x++) {
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! + 0.5 * dt * rForce[x]![a]!
      const d = dot8(pR[x]!, cfg.rotors[x]!)
      for (let a = 0; a < 8; a++) pR[x]![a] = pR[x]![a]! - d * cfg.rotors[x]![a]!
    }
  }
}

function det4Complex(m: readonly (readonly C64[])[]): C64 {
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

function l4MeasureSingle(inv: CMat): {
  readonly sigmaMin: number
  readonly c2fDt1: number
  readonly c4fDt1: number
  readonly active4Min: number
  readonly orth24Max: number
} {
  const dim = inv.n
  // sigmaMin via deterministic power iteration matching Rust
  const vr = new Float64Array(dim)
  const vi = new Float64Array(dim)
  let norm2 = 0.0
  for (let i = 0; i < dim; i++) {
    vr[i] = Math.sin(i * 1.61803398875)
    vi[i] = Math.cos(i * 0.7320508)
    norm2 += vr[i]! * vr[i]! + vi[i]! * vi[i]!
  }
  let norm = Math.sqrt(norm2)
  for (let i = 0; i < dim; i++) {
    vr[i] = vr[i]! / norm
    vi[i] = vi[i]! / norm
  }
  const wr = new Float64Array(dim)
  const wi = new Float64Array(dim)
  let lam = 1.0
  for (let it = 0; it < 18; it++) {
    for (let r = 0; r < dim; r++) {
      let sr = 0.0
      let si = 0.0
      const rOff = r * dim
      for (let c = 0; c < dim; c++) {
        const gr = inv.re[rOff + c]!
        const gi = inv.im[rOff + c]!
        sr += gr * vr[c]! - gi * vi[c]!
        si += gr * vi[c]! + gi * vr[c]!
      }
      wr[r] = sr
      wi[r] = si
    }
    norm2 = 0.0
    for (let c = 0; c < dim; c++) {
      let sr = 0.0
      let si = 0.0
      for (let r = 0; r < dim; r++) {
        const gr = inv.re[r * dim + c]!
        const gi = -inv.im[r * dim + c]!
        sr += gr * wr[r]! - gi * wi[r]!
        si += gr * wi[r]! + gi * wr[r]!
      }
      vr[c] = sr
      vi[c] = si
      norm2 += sr * sr + si * si
    }
    lam = Math.sqrt(norm2)
    for (let i = 0; i < dim; i++) {
      vr[i] = vr[i]! / lam
      vi[i] = vi[i]! / lam
    }
  }
  const sigmaMin = 1.0 / Math.sqrt(Math.max(lam, 1e-15))

  // C_2f(dt=1) and C_4f(dt=1)
  let c2f = 0.0
  let c4f = 0.0
  let cnt = 0
  for (let x = 0; x < 16; x++) {
    const tx = Math.floor(x / 4)
    for (let y = 0; y < 16; y++) {
      const ty = Math.floor(y / 4)
      if ((ty + 4 - tx) % 4 !== 1) continue
      cnt++
      let s2 = 0.0
      for (let f1 = 0; f1 < 8; f1++) {
        for (let f2 = 0; f2 < 8; f2++) {
          const i00 = (y * 16 + f1) * dim + (x * 16 + f2)
          const i01 = (y * 16 + f1) * dim + (x * 16 + 8 + f2)
          const i10 = (y * 16 + 8 + f1) * dim + (x * 16 + f2)
          const i11 = (y * 16 + 8 + f1) * dim + (x * 16 + 8 + f2)
          s2 +=
            inv.re[i00]! * inv.re[i11]! -
            inv.im[i00]! * inv.im[i11]! -
            (inv.re[i01]! * inv.re[i10]! - inv.im[i01]! * inv.im[i10]!)
        }
      }
      c2f += s2 / 8.0
      let s4 = 0.0
      for (let ca = 0; ca < 2; ca++) {
        const cb = 1 - ca
        const sab = ca === 0 ? 1 : -1
        for (let cc = 0; cc < 2; cc++) {
          const cd = 1 - cc
          const scd = cc === 0 ? 1 : -1
          const cy = [ca, cb, cc, cd]
          for (let cpa = 0; cpa < 2; cpa++) {
            const cpb = 1 - cpa
            const spab = cpa === 0 ? 1 : -1
            for (let cpc = 0; cpc < 2; cpc++) {
              const cpd = 1 - cpc
              const spcd = cpc === 0 ? 1 : -1
              const cx = [cpa, cpb, cpc, cpd]
              const m4: C64[][] = []
              for (let p = 0; p < 4; p++) {
                const row = y * 16 + cy[p]! * 8 + p
                const rowArr: C64[] = []
                for (let q = 0; q < 4; q++) {
                  const col = x * 16 + cx[q]! * 8 + q
                  rowArr.push({ re: inv.re[row * dim + col]!, im: inv.im[row * dim + col]! })
                }
                m4.push(rowArr)
              }
              s4 += sab * scd * spab * spcd * det4Complex(m4).re
            }
          }
        }
      }
      c4f += s4 / 16.0
    }
  }

  let active4Min = Infinity
  let orth24Max = 0.0
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      let acc = 0.0
      for (let x = 0; x < 16; x++) {
        const eps = l4Eps(x)
        for (let c = 0; c < 2; c++) {
          const gab = inv.re[(x * 16 + c * 8 + a) * dim + (x * 16 + c * 8 + b)]!
          const gba = inv.re[(x * 16 + c * 8 + b) * dim + (x * 16 + c * 8 + a)]!
          acc += eps * 0.5 * (gab - gba)
        }
      }
      const val = Math.abs(acc / 32.0)
      const isFano1 = (a === 0 && b === 1) || (a === 2 && b === 3) || (a === 4 && b === 5) || (a === 6 && b === 7)
      if (isFano1) active4Min = Math.min(active4Min, val)
      else orth24Max = Math.max(orth24Max, val)
    }
  }

  return { sigmaMin, c2fDt1: c2f / cnt, c4fDt1: c4f / cnt, active4Min, orth24Max }
}

// =================================================================================================
// 5. PARITY MICRO-BENCHMARK & LIVE PERTURBED-COMPUTATION PROBES
// =================================================================================================

export interface ParityMicroBenchmark {
  readonly d4QPlus1Index: number
  readonly d4QPlus1GwErr: number
  readonly d4QPlus1MinHwEig: number
  readonly d4QMinus1Index: number
  readonly d4QZeroIndex: number
  readonly luscher2dWeyl1Re: number
  readonly luscher2d3450Re: number
  readonly luscher4dWeyl1Cocycle: number
  readonly luscher4dSm16Cocycle: number
  readonly luscher4dSm15AnomCocycle: number
  readonly smgLogDetRe: number
  readonly smgPhaseSinAbs: number
  readonly smgPlaquette0: number
  readonly smgGaugeForce00: number
  readonly smgRotorForce00: number
  readonly smgPostStepPlaquette: number
  readonly smgPostStepLogDet: number
  readonly smgSigmaMin: number
  readonly smgC2fDt1: number
  readonly smgC4fDt1: number
}

export const SM16_SPECIES: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 6, 6],
  [1, -4, 6, 3],
  [1, 2, 6, 3],
  [1, -3, 6, 2],
  [1, 6, 6, 1],
  [1, 0, 6, 1],
]

export const SM15_ANOM_SPECIES: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 6, 6],
  [1, -4, 6, 3],
  [1, 2, 6, 3],
  [1, -3, 6, 2],
  [1, 0, 6, 1],
]

export function runParityMicroBenchmark(): ParityMicroBenchmark {
  const ovP1 = probeD4OverlapInstanton({ m01: 1, m23: -1 })
  const ovM1 = probeD4OverlapInstanton({ m01: 1, m23: 1 })
  const ov0 = probeD4OverlapInstanton({ m01: 0, m23: 0 })

  const l2Weyl = probeLuscher2dSet([[1, 1]], 4)
  const l2_3450 = probeLuscher2dSet([[1, 3], [1, 4], [-1, 5], [-1, 0]], 4)

  const cache4d = new Map<string, number>()
  const l4W1 = probeLuscher4dCocycleSet([[1, 1, 1, 1]], cache4d)
  const l4Sm16 = probeLuscher4dCocycleSet(SM16_SPECIES, cache4d)
  const l4Sm15 = probeLuscher4dCocycleSet(SM15_ANOM_SPECIES, cache4d)

  const octGammas = buildOctGammas()
  const rng = new SplitMix64(0x20260002n)
  const cfg = l4RandomCfg(rng)
  const { plaq: plaq0 } = l4GaugeActionAndPlaq(cfg, 2.0)
  const fev0 = l4EvalFermionExact(cfg, 2.0, 0.0, octGammas, true)
  const meas = l4MeasureSingle(fev0.invFull!)
  const { gForce: fg0, rForce: fr0 } = l4ComputeForces(cfg, 2.0, 2.0, octGammas)

  const pG: [number, number, number][] = Array.from({ length: 32 }, () => [
    rng.nextNormal(),
    rng.nextNormal(),
    rng.nextNormal(),
  ])
  const pR: Float64Array[] = []
  for (let x = 0; x < 16; x++) {
    const v = new Float64Array(8)
    for (let a = 0; a < 8; a++) v[a] = rng.nextNormal()
    const d = dot8(v, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) v[a] = v[a]! - d * cfg.rotors[x]![a]!
    pR.push(v)
  }
  l4Leapfrog(cfg, pG, pR, 2.0, 2.0, octGammas, 0.05, 2)
  const { plaq: plaq1 } = l4GaugeActionAndPlaq(cfg, 2.0)
  const fev1 = l4EvalFermionExact(cfg, 2.0, 0.0, octGammas, false)

  return {
    d4QPlus1Index: ovP1.indexTraceVal,
    d4QPlus1GwErr: ovP1.gwRelationErr,
    d4QPlus1MinHwEig: ovP1.minAbsHwEig,
    d4QMinus1Index: ovM1.indexTraceVal,
    d4QZeroIndex: ov0.indexTraceVal,
    luscher2dWeyl1Re: l2Weyl.berryRe,
    luscher2d3450Re: l2_3450.berryRe,
    luscher4dWeyl1Cocycle: l4W1,
    luscher4dSm16Cocycle: l4Sm16,
    luscher4dSm15AnomCocycle: l4Sm15,
    smgLogDetRe: fev0.logAbsDet,
    smgPhaseSinAbs: Math.abs(Math.sin(fev0.phase)),
    smgPlaquette0: plaq0,
    smgGaugeForce00: fg0[0]![0],
    smgRotorForce00: fr0[0]![0]!,
    smgPostStepPlaquette: plaq1,
    smgPostStepLogDet: fev1.logAbsDet,
    smgSigmaMin: meas.sigmaMin,
    smgC2fDt1: meas.c2fDt1,
    smgC4fDt1: meas.c4fDt1,
  }
}

export function probeGaugedSmgForceFdErr(opts: {
  readonly flipGaugeFermion?: boolean
  readonly flipRotorFermion?: boolean
}): { readonly gaugeRelErr: number; readonly rotorRelErr: number } {
  const octGammas = buildOctGammas()
  const rng = new SplitMix64(0x4c019a23n)
  const cfg = l4RandomCfg(rng)
  const gProbe = 1.2
  const { gForce, rForce } = l4ComputeForces(cfg, 2.0, gProbe, octGammas, opts)
  const eps = 1e-6
  const pot = (c: Smg4x4Cfg): number =>
    l4GaugeActionAndPlaq(c, 2.0).sg - l4EvalFermionExact(c, gProbe, 0.0, octGammas, false).logAbsDet

  const cloneCfg = (c: Smg4x4Cfg): Smg4x4Cfg => ({
    links: c.links.slice(),
    rotors: c.rotors.map((r) => new Float64Array(r)),
  })

  // Gauge link 0 across all 3 su(2) generators
  let gaugeRelErr = 0.0
  for (let k = 0; k < 3; k++) {
    const cpG = cloneCfg(cfg)
    const cmG = cloneCfg(cfg)
    const vp: [number, number, number] = [0, 0, 0]
    const vm: [number, number, number] = [0, 0, 0]
    vp[k] = eps
    vm[k] = -eps
    cpG.links[0] = qNormalize(qMul(qFromExp(vp[0], vp[1], vp[2]), cfg.links[0]!))
    cmG.links[0] = qNormalize(qMul(qFromExp(vm[0], vm[1], vm[2]), cfg.links[0]!))
    const fdG = -(pot(cpG) - pot(cmG)) / (2.0 * eps)
    gaugeRelErr = Math.max(gaugeRelErr, Math.abs(gForce[0]![k]! - fdG) / Math.max(Math.abs(fdG), 1.0))
  }

  // Rotor site 0 along a unit tangent direction
  const tang = new Float64Array(8)
  for (let a = 0; a < 8; a++) tang[a] = rng.nextNormal()
  const d = dot8(tang, cfg.rotors[0]!)
  for (let a = 0; a < 8; a++) tang[a] = tang[a]! - d * cfg.rotors[0]![a]!
  const tn = Math.sqrt(dot8(tang, tang))
  for (let a = 0; a < 8; a++) tang[a] = tang[a]! / tn
  const cpR = cloneCfg(cfg)
  const cmR = cloneCfg(cfg)
  for (let a = 0; a < 8; a++) {
    cpR.rotors[0]![a] = Math.cos(eps) * cfg.rotors[0]![a]! + Math.sin(eps) * tang[a]!
    cmR.rotors[0]![a] = Math.cos(eps) * cfg.rotors[0]![a]! - Math.sin(eps) * tang[a]!
  }
  const fdR = -(pot(cpR) - pot(cmR)) / (2.0 * eps)
  const anaR = dot8(rForce[0]!, tang)
  const rotorRelErr = Math.abs(anaR - fdR) / Math.max(Math.abs(fdR), 1.0)
  return { gaugeRelErr, rotorRelErr }
}

export function probeGaugedSmgReversibility(corruptEuler = false): number {
  const octGammas = buildOctGammas()
  const rng = new SplitMix64(0x91827364n)
  const cfg0 = l4RandomCfg(rng)
  const cfg: Smg4x4Cfg = {
    links: cfg0.links.slice(),
    rotors: cfg0.rotors.map((r) => new Float64Array(r)),
  }
  const pG: [number, number, number][] = Array.from({ length: 32 }, () => [
    rng.nextNormal(),
    rng.nextNormal(),
    rng.nextNormal(),
  ])
  const pR: Float64Array[] = []
  for (let x = 0; x < 16; x++) {
    const v = new Float64Array(8)
    for (let a = 0; a < 8; a++) v[a] = rng.nextNormal()
    const d = dot8(v, cfg.rotors[x]!)
    for (let a = 0; a < 8; a++) v[a] = v[a]! - d * cfg.rotors[x]![a]!
    pR.push(v)
  }
  l4Leapfrog(cfg, pG, pR, 2.0, 2.0, octGammas, 0.05, 3, corruptEuler)
  for (let i = 0; i < 32; i++) {
    pG[i]![0] = -pG[i]![0]
    pG[i]![1] = -pG[i]![1]
    pG[i]![2] = -pG[i]![2]
  }
  for (let x = 0; x < 16; x++) {
    for (let a = 0; a < 8; a++) pR[x]![a] = -pR[x]![a]!
  }
  l4Leapfrog(cfg, pG, pR, 2.0, 2.0, octGammas, 0.05, 3, corruptEuler)
  let maxErr = 0.0
  for (let i = 0; i < 32; i++) {
    const a = cfg0.links[i]!
    const b = cfg.links[i]!
    maxErr = Math.max(maxErr, Math.abs(a.a0 - b.a0), Math.abs(a.a1 - b.a1), Math.abs(a.a2 - b.a2), Math.abs(a.a3 - b.a3))
  }
  for (let x = 0; x < 16; x++) {
    for (let a = 0; a < 8; a++) maxErr = Math.max(maxErr, Math.abs(cfg0.rotors[x]![a]! - cfg.rotors[x]![a]!))
  }
  return maxErr
}

export function probeU2TwistSignProblem(theta: number): { readonly maxSinPhase: number; readonly minCosPhase: number } {
  const octGammas = buildOctGammas()
  const rng = new SplitMix64(0x51a70002n)
  let maxSin = 0.0
  let minCos = 1.0
  for (let s = 0; s < 4; s++) {
    const cfg = l4RandomCfg(rng)
    const { phase } = l4EvalFermionExact(cfg, 2.0, 0.0, octGammas, false, theta)
    maxSin = Math.max(maxSin, Math.abs(Math.sin(phase)))
    minCos = Math.min(minCos, Math.cos(phase))
  }
  return { maxSinPhase: maxSin, minCosPhase: minCos }
}

export function probeExplicitBreakBilinears(mBreak: number): { readonly active4Min: number; readonly orth24Max: number } {
  const octGammas = buildOctGammas()
  const rng = new SplitMix64(0x70000002n)
  const cfg = l4RandomCfg(rng)
  const fev = l4EvalFermionExact(cfg, 1.5, mBreak, octGammas, true)
  const meas = l4MeasureSingle(fev.invFull!)
  return { active4Min: meas.active4Min, orth24Max: meas.orth24Max }
}
