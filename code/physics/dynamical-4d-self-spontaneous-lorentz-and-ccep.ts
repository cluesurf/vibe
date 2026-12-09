/**
 * Dynamical 4D Self, Spontaneous A_4 Lorentz Frame Synchronization, and Archival Human Intracranial CCEP
 *
 * Strictly deterministic (zero Math.random, zero external deps beyond Node built-ins) TypeScript
 * implementation mirroring `code/compute/physics/dynamical-4d-self-lorentz-ccep-rust/src/main.rs`
 * to < 1e-9 parity across all four tracks.
 */

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const PIN_DS004370_CCEP_SHA256 =
  '0c4d2ecbdeab2ae486cab4192f8312500947ee92c6e50e09250de89bb73741b0'

export interface Complex64 {
  re: number
  im: number
}

function cNew(re: number, im: number): Complex64 {
  return { re, im }
}

function cPolar(r: number, theta: number): Complex64 {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
}

function cAdd(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cScale(a: Complex64, s: number): Complex64 {
  return { re: a.re * s, im: a.im * s }
}

function cConj(a: Complex64): Complex64 {
  return { re: a.re, im: -a.im }
}

function cNormSq(a: Complex64): number {
  return a.re * a.re + a.im * a.im
}

const MASK64 = (1n << 64n) - 1n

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
    const v = this.nextU64() >> 11n
    return Number(v) / 9007199254740992
  }

  nextUsize(bound: number): number {
    return Number(this.nextU64() % BigInt(bound))
  }
}

function applyZ3PlaquetteUnitary(
  psiRe: Float64Array,
  psiIm: Float64Array,
  i0: number,
  i1: number,
  i2: number,
  theta: number,
  phi: number,
): void {
  const twoPi3 = (2 * Math.PI) / 3
  const invSqrt3 = 1 / Math.sqrt(3)
  const wr = Math.cos(twoPi3)
  const wi = Math.sin(twoPi3)
  const w2r = wr
  const w2i = -wi

  const x0r = psiRe[i0]!
  const x0i = psiIm[i0]!
  const x1r = psiRe[i1]!
  const x1i = psiIm[i1]!
  const x2r = psiRe[i2]!
  const x2i = psiIm[i2]!

  const y0r = (x0r + x1r + x2r) * invSqrt3
  const y0i = (x0i + x1i + x2i) * invSqrt3
  const y1r = (x0r + (x1r * w2r - x1i * w2i) + (x2r * wr - x2i * wi)) * invSqrt3
  const y1i = (x0i + (x1r * w2i + x1i * w2r) + (x2r * wi + x2i * wr)) * invSqrt3
  const y2r = (x0r + (x1r * wr - x1i * wi) + (x2r * w2r - x2i * w2i)) * invSqrt3
  const y2i = (x0i + (x1r * wi + x1i * wr) + (x2r * w2i + x2i * w2r)) * invSqrt3

  const a0 = theta * 2 * Math.cos(-phi)
  const a1 = theta * 2 * Math.cos(twoPi3 - phi)
  const a2 = theta * 2 * Math.cos(2 * twoPi3 - phi)
  const e0r = Math.cos(a0)
  const e0i = Math.sin(a0)
  const e1r = Math.cos(a1)
  const e1i = Math.sin(a1)
  const e2r = Math.cos(a2)
  const e2i = Math.sin(a2)

  const z0r = y0r * e0r - y0i * e0i
  const z0i = y0r * e0i + y0i * e0r
  const z1r = y1r * e1r - y1i * e1i
  const z1i = y1r * e1i + y1i * e1r
  const z2r = y2r * e2r - y2i * e2i
  const z2i = y2r * e2i + y2i * e2r

  psiRe[i0] = (z0r + z1r + z2r) * invSqrt3
  psiIm[i0] = (z0i + z1i + z2i) * invSqrt3
  psiRe[i1] = (z0r + (z1r * wr - z1i * wi) + (z2r * w2r - z2i * w2i)) * invSqrt3
  psiIm[i1] = (z0i + (z1r * wi + z1i * wr) + (z2r * w2i + z2i * w2r)) * invSqrt3
  psiRe[i2] = (z0r + (z1r * w2r - z1i * w2i) + (z2r * wr - z2i * wi)) * invSqrt3
  psiIm[i2] = (z0i + (z1r * w2i + z1i * w2r) + (z2r * wi + z2i * wr)) * invSqrt3
}

function applyGivensXFlat(
  psiRe: Float64Array,
  psiIm: Float64Array,
  i: number,
  j: number,
  theta: number,
): void {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const ar = psiRe[i]!
  const ai = psiIm[i]!
  const br = psiRe[j]!
  const bi = psiIm[j]!
  psiRe[i] = c * ar + s * bi
  psiIm[i] = c * ai - s * br
  psiRe[j] = s * ai + c * br
  psiIm[j] = -s * ar + c * bi
}

// ============================================================================
// Part 1A: Genuine Multi-Dimensional Z_3 Kogut-Susskind Confining Bag
// ============================================================================

function plaqIdx(v: number, e0: number, e1: number, e2: number, e3: number): number {
  return v * 81 + ((e0 * 3 + e1) * 3 + e2) * 3 + e3
}

function plaqGaussCharge(u: number, v: number, e: readonly [number, number, number, number]): number {
  const qU = ((u === v ? 1 : 0) + (u === 0 ? 2 : 0)) % 3
  const prev = (u + 3) % 4
  return (e[u]! + 3 - e[prev]! + 3 - qU) % 3
}

export interface PlaqGaussVerificationResult {
  readonly explicitDim: number
  readonly physicalGaussDim: number
  readonly unitarityErr: number
  readonly gaussMaxCommErr: number
  readonly hamiltonianGaussCommErr: number
  readonly gaussMinDistFromId: number
  readonly gaussMinPairwiseDist: number
  readonly gaussProductErr: number
}

export function verifyExplicit2x2Z3PlaquetteGauss(
  breakLockstep = false,
): PlaqGaussVerificationResult {
  const dim = 324
  const omega = cPolar(1, (2 * Math.PI) / 3)
  const omegaPows: readonly Complex64[] = [cNew(1, 0), omega, cMul(omega, omega)]

  const gRe = Array.from({ length: 4 }, () => new Float64Array(dim))
  const gIm = Array.from({ length: 4 }, () => new Float64Array(dim))
  const activeCount = new Int32Array(dim)
  let physDim = 0

  for (let i = 0; i < dim; i++) {
    const v = Math.floor(i / 81)
    const rem = i % 81
    const e0 = Math.floor(rem / 27)
    const e1 = Math.floor(rem / 9) % 3
    const e2 = Math.floor(rem / 3) % 3
    const e3 = rem % 3
    const e: [number, number, number, number] = [e0, e1, e2, e3]
    activeCount[i] = (e0 !== 0 ? 1 : 0) + (e1 !== 0 ? 1 : 0) + (e2 !== 0 ? 1 : 0) + (e3 !== 0 ? 1 : 0)
    let allZero = true
    for (let u = 0; u < 4; u++) {
      const gu = plaqGaussCharge(u, v, e)
      if (gu !== 0) allZero = false
      const w = omegaPows[gu]!
      gRe[u]![i] = w.re
      gIm[u]![i] = w.im
    }
    if (allZero) physDim++
  }

  let minDistId = Number.POSITIVE_INFINITY
  for (let u = 0; u < 4; u++) {
    let sq = 0
    for (let i = 0; i < dim; i++) {
      const dr = gRe[u]![i]! - 1
      const di = gIm[u]![i]!
      sq += dr * dr + di * di
    }
    const d = Math.sqrt(sq)
    if (d < minDistId) minDistId = d
  }

  let minPairDist = Number.POSITIVE_INFINITY
  for (let u = 0; u < 4; u++) {
    for (let w = u + 1; w < 4; w++) {
      let sq = 0
      for (let i = 0; i < dim; i++) {
        const dr = gRe[u]![i]! - gRe[w]![i]!
        const di = gIm[u]![i]! - gIm[w]![i]!
        sq += dr * dr + di * di
      }
      const d = Math.sqrt(sq)
      if (d < minPairDist) minPairDist = d
    }
  }

  let prodSq = 0
  for (let i = 0; i < dim; i++) {
    let p = cNew(1, 0)
    for (let u = 0; u < 4; u++) {
      p = cMul(p, cNew(gRe[u]![i]!, gIm[u]![i]!))
    }
    prodSq += cNormSq(cSub(p, cNew(1, 0)))
  }
  const gaussProductErr = Math.sqrt(prodSq)

  const tHop = 0.35
  const gE = 1.6
  const gB = 0.4
  const dt = 0.5

  const hamCommSq = new Float64Array(4)
  for (let eCode = 0; eCode < 81; eCode++) {
    const e0 = Math.floor(eCode / 27)
    const e1 = Math.floor(eCode / 9) % 3
    const e2 = Math.floor(eCode / 3) % 3
    const e3 = eCode % 3
    const e: [number, number, number, number] = [e0, e1, e2, e3]
    for (let k = 0; k < 4; k++) {
      const eTo: [number, number, number, number] = [e0, e1, e2, e3]
      if (!(breakLockstep && k === 0)) {
        eTo[k] = (eTo[k]! + 2) % 3
      }
      const i = plaqIdx(k, e[0], e[1], e[2], e[3])
      const j = plaqIdx((k + 1) % 4, eTo[0], eTo[1], eTo[2], eTo[3])
      for (let u = 0; u < 4; u++) {
        const dr = gRe[u]![j]! - gRe[u]![i]!
        const di = gIm[u]![j]! - gIm[u]![i]!
        hamCommSq[u] = hamCommSq[u]! + 2 * tHop * tHop * (dr * dr + di * di)
      }
    }
    for (let v = 0; v < 4; v++) {
      const i = plaqIdx(v, e0, e1, e2, e3)
      const jp = plaqIdx(v, (e0 + 1) % 3, (e1 + 1) % 3, (e2 + 1) % 3, (e3 + 1) % 3)
      const jm = plaqIdx(v, (e0 + 2) % 3, (e1 + 2) % 3, (e2 + 2) % 3, (e3 + 2) % 3)
      for (let u = 0; u < 4; u++) {
        const dpr = gRe[u]![jp]! - gRe[u]![i]!
        const dpi = gIm[u]![jp]! - gIm[u]![i]!
        const dmr = gRe[u]![jm]! - gRe[u]![i]!
        const dmi = gIm[u]![jm]! - gIm[u]![i]!
        hamCommSq[u] = hamCommSq[u]! + gB * gB * (dpr * dpr + dpi * dpi + dmr * dmr + dmi * dmi)
      }
    }
  }
  let hamiltonianGaussCommErr = 0
  for (let u = 0; u < 4; u++) {
    const err = Math.sqrt(hamCommSq[u]!)
    if (err > hamiltonianGaussCommErr) hamiltonianGaussCommErr = err
  }

  const uRe = new Float64Array(dim * dim)
  const uIm = new Float64Array(dim * dim)
  const psiRe = new Float64Array(dim)
  const psiIm = new Float64Array(dim)

  const halfEPhRe = new Float64Array(5)
  const halfEPhIm = new Float64Array(5)
  for (let a = 0; a <= 4; a++) {
    const ang = -0.5 * dt * gE * a
    halfEPhRe[a] = Math.cos(ang)
    halfEPhIm[a] = Math.sin(ang)
  }

  for (let col = 0; col < dim; col++) {
    psiRe.fill(0)
    psiIm.fill(0)
    psiRe[col] = 1

    for (let i = 0; i < dim; i++) {
      const a = activeCount[i]!
      const pr = halfEPhRe[a]!
      const pi = halfEPhIm[a]!
      const xr = psiRe[i]!
      const xi = psiIm[i]!
      psiRe[i] = xr * pr - xi * pi
      psiIm[i] = xr * pi + xi * pr
    }

    for (let k = 0; k < 4; k++) {
      const kn = (k + 1) % 4
      for (let eCode = 0; eCode < 81; eCode++) {
        const e0 = Math.floor(eCode / 27)
        const e1 = Math.floor(eCode / 9) % 3
        const e2 = Math.floor(eCode / 3) % 3
        const e3 = eCode % 3
        const eTo: [number, number, number, number] = [e0, e1, e2, e3]
        if (!(breakLockstep && k === 0)) {
          eTo[k] = (eTo[k]! + 2) % 3
        }
        const ia = plaqIdx(k, e0, e1, e2, e3)
        const ib = plaqIdx(kn, eTo[0], eTo[1], eTo[2], eTo[3])
        applyGivensXFlat(psiRe, psiIm, ia, ib, dt * tHop)
      }
    }

    for (let v = 0; v < 4; v++) {
      for (let e1 = 0; e1 < 3; e1++) {
        for (let e2 = 0; e2 < 3; e2++) {
          for (let e3 = 0; e3 < 3; e3++) {
            const i0 = plaqIdx(v, 0, e1, e2, e3)
            const i1 = plaqIdx(v, 1, (e1 + 1) % 3, (e2 + 1) % 3, (e3 + 1) % 3)
            const i2 = plaqIdx(v, 2, (e1 + 2) % 3, (e2 + 2) % 3, (e3 + 2) % 3)
            applyZ3PlaquetteUnitary(psiRe, psiIm, i0, i1, i2, dt * gB, 0)
          }
        }
      }
    }

    for (let i = 0; i < dim; i++) {
      const a = activeCount[i]!
      const pr = halfEPhRe[a]!
      const pi = halfEPhIm[a]!
      const xr = psiRe[i]!
      const xi = psiIm[i]!
      psiRe[i] = xr * pr - xi * pi
      psiIm[i] = xr * pi + xi * pr
    }

    for (let row = 0; row < dim; row++) {
      uRe[row * dim + col] = psiRe[row]!
      uIm[row * dim + col] = psiIm[row]!
    }
  }

  let unitSq = 0
  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < dim; k++) {
        const ar = uRe[k * dim + i]!
        const ai = uIm[k * dim + i]!
        const br = uRe[k * dim + j]!
        const bi = uIm[k * dim + j]!
        sr += ar * br + ai * bi
        si += ar * bi - ai * br
      }
      if (i === j) sr -= 1
      unitSq += sr * sr + si * si
    }
  }

  let maxComm = 0
  for (let u = 0; u < 4; u++) {
    let commSq = 0
    const gr = gRe[u]!
    const gi = gIm[u]!
    for (let i = 0; i < dim; i++) {
      const gir = gr[i]!
      const gii = gi[i]!
      const rowOff = i * dim
      for (let j = 0; j < dim; j++) {
        const dgr = gr[j]! - gir
        const dgi = gi[j]! - gii
        const ur = uRe[rowOff + j]!
        const ui = uIm[rowOff + j]!
        const dr = ur * dgr - ui * dgi
        const di = ur * dgi + ui * dgr
        commSq += dr * dr + di * di
      }
    }
    const err = Math.sqrt(commSq)
    if (err > maxComm) maxComm = err
  }

  return {
    explicitDim: dim,
    physicalGaussDim: physDim,
    unitarityErr: Math.sqrt(unitSq),
    gaussMaxCommErr: maxComm,
    hamiltonianGaussCommErr,
    gaussMinDistFromId: minDistId,
    gaussMinPairwiseDist: minPairDist,
    gaussProductErr,
  }
}

export interface BagSimMetrics {
  readonly hilbertDim: number
  readonly loopSectors: number
  readonly coreRetentionB1Mean: number
  readonly coreRetentionFinal: number
  readonly cOddArrowMean: number
  readonly unitarityMaxNormErr: number
}

export function runMultidimBagSim(
  dimD: number,
  wShells: number,
  tBeats: number,
  gE: number,
  phiC: number,
): BagSimMetrics {
  const vCore = 4
  const nPos = vCore * (1 + wShells)
  const nLoops = dimD === 2 ? 3 : 27
  const hilbDim = nPos * nLoops

  const activeLinks = new Int32Array(hilbDim)
  for (let v = 0; v < vCore; v++) {
    for (let r = 0; r <= wShells; r++) {
      const pos = v * (1 + wShells) + r
      for (let h = 0; h < nLoops; h++) {
        let coreActive = 0
        if (dimD === 2) {
          const e3 = h
          const e2 = (e3 + (v === 3 ? 2 : 0)) % 3
          const e1 = (e2 + (v === 2 ? 2 : 0)) % 3
          const e0 = (e1 + (v === 1 ? 2 : 0)) % 3
          coreActive =
            (e0 !== 0 ? 1 : 0) + (e1 !== 0 ? 1 : 0) + (e2 !== 0 ? 1 : 0) + (e3 !== 0 ? 1 : 0)
        } else {
          const h0 = Math.floor(h / 9)
          const h1 = Math.floor(h / 3) % 3
          const h2 = h % 3
          const e3 = h0
          const e4 = h1
          const e5 = h2
          const e0 = (h0 + 3 - h2 + (v === 1 ? 2 : 0)) % 3
          const e1 = (h1 + 3 - h0 + (v === 2 ? 2 : 0)) % 3
          const e2 = (h2 + 3 - h1 + (v === 3 ? 2 : 0)) % 3
          coreActive =
            (e0 !== 0 ? 1 : 0) +
            (e1 !== 0 ? 1 : 0) +
            (e2 !== 0 ? 1 : 0) +
            (e3 !== 0 ? 1 : 0) +
            (e4 !== 0 ? 1 : 0) +
            (e5 !== 0 ? 1 : 0)
        }
        activeLinks[pos * nLoops + h] = coreActive + r
      }
    }
  }

  const stateIdx = (v: number, r: number, h: number): number =>
    (v * (1 + wShells) + r) * nLoops + h

  const psiRe = new Float64Array(hilbDim)
  const psiIm = new Float64Array(hilbDim)
  psiRe[stateIdx(0, 0, 0)] = 1

  const nSub = 4
  const dt = 1 / nSub
  const tHop = 0.45
  const thetaLeak = 0.58 * dt
  const thetaWake = 1.4 * dt
  const thetaB = 1.65 * dt

  const maxActive = 6 + wShells
  const halfPhRe = new Float64Array(maxActive + 1)
  const halfPhIm = new Float64Array(maxActive + 1)
  for (let a = 0; a <= maxActive; a++) {
    const ang = -0.5 * dt * gE * a
    halfPhRe[a] = Math.cos(ang)
    halfPhIm[a] = Math.sin(ang)
  }

  const coreDim = vCore * nLoops
  const coreTermRe = new Float64Array(coreDim)
  const coreTermIm = new Float64Array(coreDim)
  const coreNextRe = new Float64Array(coreDim)
  const coreNextIm = new Float64Array(coreDim)
  const coreAccRe = new Float64Array(coreDim)
  const coreAccIm = new Float64Array(coreDim)

  const z3Sgn = (e: number): number => (e === 1 ? 1 : e === 2 ? -1 : 0)

  let b1Sum = 0
  let vOddSum = 0
  let maxNormErr = 0
  let finalB1 = 0

  for (let t = 0; t < tBeats; t++) {
    for (let sub = 0; sub < nSub; sub++) {
      if (gE !== 0) {
        for (let i = 0; i < hilbDim; i++) {
          const a = activeLinks[i]!
          const pr = halfPhRe[a]!
          const pi = halfPhIm[a]!
          const xr = psiRe[i]!
          const xi = psiIm[i]!
          psiRe[i] = xr * pr - xi * pi
          psiIm[i] = xr * pi + xi * pr
        }
      }

      for (let v = 0; v < vCore; v++) {
        for (let h = 0; h < nLoops; h++) {
          const si = stateIdx(v, 0, h)
          const ci = v * nLoops + h
          const xr = psiRe[si]!
          const xi = psiIm[si]!
          coreTermRe[ci] = xr
          coreTermIm[ci] = xi
          coreAccRe[ci] = xr
          coreAccIm[ci] = xi
        }
      }

      for (let order = 1; order <= 12; order++) {
        coreNextRe.fill(0)
        coreNextIm.fill(0)
        const cIm = (-dt * tHop) / order
        if (dimD === 2) {
          for (const [a, b] of [
            [0, 1],
            [1, 2],
            [2, 3],
          ] as const) {
            for (let h = 0; h < 3; h++) {
              const ia = a * 3 + h
              const ib = b * 3 + h
              coreNextRe[ia] = coreNextRe[ia]! - coreTermIm[ib]! * cIm
              coreNextIm[ia] = coreNextIm[ia]! + coreTermRe[ib]! * cIm
              coreNextRe[ib] = coreNextRe[ib]! - coreTermIm[ia]! * cIm
              coreNextIm[ib] = coreNextIm[ib]! + coreTermRe[ia]! * cIm
            }
          }
          for (let h = 0; h < 3; h++) {
            const ia = 9 + h
            const ib = (h + 2) % 3
            coreNextRe[ia] = coreNextRe[ia]! - coreTermIm[ib]! * cIm
            coreNextIm[ia] = coreNextIm[ia]! + coreTermRe[ib]! * cIm
            coreNextRe[ib] = coreNextRe[ib]! - coreTermIm[ia]! * cIm
            coreNextIm[ib] = coreNextIm[ib]! + coreTermRe[ia]! * cIm
          }
        } else {
          for (let b = 1; b < 4; b++) {
            for (let h = 0; h < 27; h++) {
              const ia = h
              const ib = b * 27 + h
              coreNextRe[ia] = coreNextRe[ia]! - coreTermIm[ib]! * cIm
              coreNextIm[ia] = coreNextIm[ia]! + coreTermRe[ib]! * cIm
              coreNextRe[ib] = coreNextRe[ib]! - coreTermIm[ia]! * cIm
              coreNextIm[ib] = coreNextIm[ib]! + coreTermRe[ia]! * cIm
            }
          }
          for (let h0 = 0; h0 < 3; h0++) {
            for (let h1 = 0; h1 < 3; h1++) {
              for (let h2 = 0; h2 < 3; h2++) {
                const h = (h0 * 3 + h1) * 3 + h2
                const hE3 = (((h0 + 2) % 3) * 3 + h1) * 3 + h2
                const ia = 27 + h
                const ib = 54 + hE3
                coreNextRe[ia] = coreNextRe[ia]! - coreTermIm[ib]! * cIm
                coreNextIm[ia] = coreNextIm[ia]! + coreTermRe[ib]! * cIm
                coreNextRe[ib] = coreNextRe[ib]! - coreTermIm[ia]! * cIm
                coreNextIm[ib] = coreNextIm[ib]! + coreTermRe[ia]! * cIm

                const hE4 = (h0 * 3 + ((h1 + 2) % 3)) * 3 + h2
                const ic = 54 + h
                const id = 81 + hE4
                coreNextRe[ic] = coreNextRe[ic]! - coreTermIm[id]! * cIm
                coreNextIm[ic] = coreNextIm[ic]! + coreTermRe[id]! * cIm
                coreNextRe[id] = coreNextRe[id]! - coreTermIm[ic]! * cIm
                coreNextIm[id] = coreNextIm[id]! + coreTermRe[ic]! * cIm

                const hE5 = (h0 * 3 + h1) * 3 + ((h2 + 2) % 3)
                const ie = 81 + h
                const iff = 27 + hE5
                coreNextRe[ie] = coreNextRe[ie]! - coreTermIm[iff]! * cIm
                coreNextIm[ie] = coreNextIm[ie]! + coreTermRe[iff]! * cIm
                coreNextRe[iff] = coreNextRe[iff]! - coreTermIm[ie]! * cIm
                coreNextIm[iff] = coreNextIm[iff]! + coreTermRe[ie]! * cIm
              }
            }
          }
        }
        for (let ci = 0; ci < coreDim; ci++) {
          const nr = coreNextRe[ci]!
          const ni = coreNextIm[ci]!
          coreTermRe[ci] = nr
          coreTermIm[ci] = ni
          coreAccRe[ci] = coreAccRe[ci]! + nr
          coreAccIm[ci] = coreAccIm[ci]! + ni
        }
      }

      for (let v = 0; v < vCore; v++) {
        for (let h = 0; h < nLoops; h++) {
          const si = stateIdx(v, 0, h)
          const ci = v * nLoops + h
          psiRe[si] = coreAccRe[ci]!
          psiIm[si] = coreAccIm[ci]!
        }
      }

      if (wShells > 0) {
        for (let v = 0; v < vCore; v++) {
          for (let h = 0; h < nLoops; h++) {
            applyGivensXFlat(psiRe, psiIm, stateIdx(v, 0, h), stateIdx(v, 1, h), thetaLeak)
            for (let r = 1; r < wShells; r += 2) {
              applyGivensXFlat(psiRe, psiIm, stateIdx(v, r, h), stateIdx(v, r + 1, h), thetaWake)
            }
            for (let r = 2; r < wShells; r += 2) {
              applyGivensXFlat(psiRe, psiIm, stateIdx(v, r, h), stateIdx(v, r + 1, h), thetaWake)
            }
          }
        }
      }

      if (dimD === 2) {
        for (let pos = 0; pos < nPos; pos++) {
          const base = pos * 3
          applyZ3PlaquetteUnitary(psiRe, psiIm, base, base + 1, base + 2, thetaB, phiC)
        }
      } else {
        for (let pos = 0; pos < nPos; pos++) {
          const base = pos * 27
          for (let h1 = 0; h1 < 3; h1++) {
            for (let h2 = 0; h2 < 3; h2++) {
              const off = base + h1 * 3 + h2
              applyZ3PlaquetteUnitary(psiRe, psiIm, off, off + 9, off + 18, thetaB, phiC)
            }
          }
          for (let h0 = 0; h0 < 3; h0++) {
            for (let h2 = 0; h2 < 3; h2++) {
              const off = base + h0 * 9 + h2
              applyZ3PlaquetteUnitary(psiRe, psiIm, off, off + 3, off + 6, thetaB, phiC)
            }
          }
          for (let h0 = 0; h0 < 3; h0++) {
            for (let h1 = 0; h1 < 3; h1++) {
              const off = base + h0 * 9 + h1 * 3
              applyZ3PlaquetteUnitary(psiRe, psiIm, off, off + 1, off + 2, thetaB, phiC)
            }
          }
        }
      }

      if (gE !== 0) {
        for (let i = 0; i < hilbDim; i++) {
          const a = activeLinks[i]!
          const pr = halfPhRe[a]!
          const pi = halfPhIm[a]!
          const xr = psiRe[i]!
          const xi = psiIm[i]!
          psiRe[i] = xr * pr - xi * pi
          psiIm[i] = xr * pi + xi * pr
        }
      }
    }

    let normTot = 0
    let coreMass = 0
    let vOdd = 0
    for (let v = 0; v < vCore; v++) {
      for (let r = 0; r <= wShells; r++) {
        for (let h = 0; h < nLoops; h++) {
          const si = stateIdx(v, r, h)
          const p = psiRe[si]! * psiRe[si]! + psiIm[si]! * psiIm[si]!
          normTot += p
          if (r === 0) {
            coreMass += p
            if (dimD === 2) {
              const e3 = h
              const e2 = (e3 + (v === 3 ? 2 : 0)) % 3
              const e1 = (e2 + (v === 2 ? 2 : 0)) % 3
              const e0 = (e1 + (v === 1 ? 2 : 0)) % 3
              vOdd += ((z3Sgn(e0) + z3Sgn(e1) + z3Sgn(e2) + z3Sgn(e3)) / 4) * p
            } else {
              const h0 = Math.floor(h / 9)
              const h1 = Math.floor(h / 3) % 3
              const h2 = h % 3
              vOdd += ((z3Sgn(h0) + z3Sgn(h1) + z3Sgn(h2)) / 3) * p
            }
          }
        }
      }
    }
    const err = Math.abs(normTot - 1)
    if (err > maxNormErr) maxNormErr = err
    b1Sum += coreMass
    vOddSum += vOdd
    finalB1 = coreMass
  }

  return {
    hilbertDim: hilbDim,
    loopSectors: nLoops,
    coreRetentionB1Mean: b1Sum / tBeats,
    coreRetentionFinal: finalB1,
    cOddArrowMean: vOddSum / tBeats,
    unitarityMaxNormErr: maxNormErr,
  }
}

export function runCounterfactualBranchSelection(
  wShells: number,
  tBeats: number,
  initM: number,
): { readonly targetAFrac: number; readonly maxNormErr: number } {
  const dim = 3 * 2 * wShells * 2
  const idx = (m: number, arm: number, r: number, dir: number): number =>
    ((m * 2 + arm) * wShells + r) * 2 + dir

  let psiRe = new Float64Array(dim)
  let psiIm = new Float64Array(dim)
  let nextRe = new Float64Array(dim)
  let nextIm = new Float64Array(dim)

  const invSqrt2 = Math.sqrt(0.5)
  psiRe[idx(initM, 0, 0, 1)] = invSqrt2
  psiRe[idx(initM, 1, 0, 1)] = invSqrt2

  const qC = [0, 1, -1]
  let fracSum = 0
  let nRead = 0
  let maxNormErr = 0

  for (let step = 0; step < tBeats; step++) {
    for (let m = 0; m < 3; m++) {
      const theta = (Math.PI / 4) * qC[m]!
      const c = Math.cos(theta)
      const s = Math.sin(theta)
      const ia = idx(m, 0, 0, 1)
      const ib = idx(m, 1, 0, 1)
      const ar = psiRe[ia]!
      const ai = psiIm[ia]!
      const br = psiRe[ib]!
      const bi = psiIm[ib]!
      psiRe[ia] = c * ar + s * br
      psiIm[ia] = c * ai + s * bi
      psiRe[ib] = c * br - s * ar
      psiIm[ib] = c * bi - s * ai
    }

    nextRe.fill(0)
    nextIm.fill(0)
    for (let m = 0; m < 3; m++) {
      for (let arm = 0; arm < 2; arm++) {
        nextRe[idx(m, arm, 0, 0)] = psiRe[idx(m, arm, 0, 1)]!
        nextIm[idx(m, arm, 0, 0)] = psiIm[idx(m, arm, 0, 1)]!
        for (let r = 0; r < wShells - 1; r++) {
          nextRe[idx(m, arm, r + 1, 0)] = psiRe[idx(m, arm, r, 0)]!
          nextIm[idx(m, arm, r + 1, 0)] = psiIm[idx(m, arm, r, 0)]!
        }
        nextRe[idx(m, arm, wShells - 1, 1)] = -psiRe[idx(m, arm, wShells - 1, 0)]!
        nextIm[idx(m, arm, wShells - 1, 1)] = -psiIm[idx(m, arm, wShells - 1, 0)]!
        for (let r = 1; r < wShells; r++) {
          nextRe[idx(m, arm, r - 1, 1)] = psiRe[idx(m, arm, r, 1)]!
          nextIm[idx(m, arm, r - 1, 1)] = psiIm[idx(m, arm, r, 1)]!
        }
      }
    }
    const tr = psiRe
    psiRe = nextRe
    nextRe = tr
    const ti = psiIm
    psiIm = nextIm
    nextIm = ti

    let massA = 0
    let massB = 0
    for (let m = 0; m < 3; m++) {
      for (let r = 0; r < wShells; r++) {
        const a0 = idx(m, 0, r, 0)
        const a1 = idx(m, 0, r, 1)
        const b0 = idx(m, 1, r, 0)
        const b1 = idx(m, 1, r, 1)
        massA +=
          psiRe[a0]! * psiRe[a0]! +
          psiIm[a0]! * psiIm[a0]! +
          psiRe[a1]! * psiRe[a1]! +
          psiIm[a1]! * psiIm[a1]!
        massB +=
          psiRe[b0]! * psiRe[b0]! +
          psiIm[b0]! * psiIm[b0]! +
          psiRe[b1]! * psiRe[b1]! +
          psiIm[b1]! * psiIm[b1]!
      }
    }
    const err = Math.abs(massA + massB - 1)
    if (err > maxNormErr) maxNormErr = err
    if (step >= 4) {
      fracSum += massA / Math.max(massA + massB, 1e-15)
      nRead++
    }
  }

  return { targetAFrac: fracSum / nRead, maxNormErr }
}

export interface BagDimSummary {
  readonly dimension: number
  readonly coreVertices: number
  readonly coreEdges: number
  readonly hilbertDim: number
  readonly loopSectors: number
  readonly tBeats: number
  readonly wakeShells: number
  readonly confiningB1Mean: number
  readonly confiningB1Final: number
  readonly unconfinedB1Mean: number
  readonly unconfinedB1Final: number
  readonly retentionRatio: number
  readonly cOddArrowMean: number
  readonly cEvenNullMean: number
  readonly cFlipAntisymmetryErr: number
  readonly unitarityMaxNormErr: number
  readonly counterfactualPTargetMem1: number
  readonly counterfactualPTargetMem2: number
  readonly counterfactualPTargetMem0: number
  readonly counterfactualDeltaP: number
  readonly closedCavityDeltaP: number
}

export interface Part1MultidimBagResult {
  readonly plaqExplicitDim: number
  readonly plaqPhysicalGaussDim: number
  readonly plaqUnitarityErr: number
  readonly plaqGaussMaxCommErr: number
  readonly plaqHamiltonianGaussCommErr: number
  readonly plaqGaussMinDistFromId: number
  readonly plaqGaussMinPairwiseDist: number
  readonly plaqGaussProductErr: number
  readonly bag2dPlaquette: BagDimSummary
  readonly bag3dTetrahedron: BagDimSummary
}

export function runPart1MultidimBag(smoke: boolean): Part1MultidimBagResult {
  const tBeats = smoke ? 24 : 36
  const wOpen = smoke ? 16 : 24
  const plaq = verifyExplicit2x2Z3PlaquetteGauss(false)

  const evalDim = (d: number, vCore: number, nEdges: number): BagDimSummary => {
    const conf = runMultidimBagSim(d, wOpen, tBeats, 1.8, 0.52)
    const unconf = runMultidimBagSim(d, wOpen, tBeats, 0.0, 0.52)
    const cNull = runMultidimBagSim(d, wOpen, tBeats, 1.8, 0.0)
    const cFlip = runMultidimBagSim(d, wOpen, tBeats, 1.8, -0.52)

    const m1 = runCounterfactualBranchSelection(24, 20, 1)
    const m2 = runCounterfactualBranchSelection(24, 20, 2)
    const m0 = runCounterfactualBranchSelection(24, 20, 0)
    const cav1 = runCounterfactualBranchSelection(2, 20, 1)
    const cav2 = runCounterfactualBranchSelection(2, 20, 2)

    return {
      dimension: d,
      coreVertices: vCore,
      coreEdges: nEdges,
      hilbertDim: conf.hilbertDim,
      loopSectors: conf.loopSectors,
      tBeats,
      wakeShells: wOpen,
      confiningB1Mean: conf.coreRetentionB1Mean,
      confiningB1Final: conf.coreRetentionFinal,
      unconfinedB1Mean: unconf.coreRetentionB1Mean,
      unconfinedB1Final: unconf.coreRetentionFinal,
      retentionRatio: conf.coreRetentionB1Mean / Math.max(unconf.coreRetentionB1Mean, 1e-15),
      cOddArrowMean: conf.cOddArrowMean,
      cEvenNullMean: cNull.cOddArrowMean,
      cFlipAntisymmetryErr: Math.abs(conf.cOddArrowMean + cFlip.cOddArrowMean),
      unitarityMaxNormErr: Math.max(
        conf.unitarityMaxNormErr,
        unconf.unitarityMaxNormErr,
        m1.maxNormErr,
        m2.maxNormErr,
      ),
      counterfactualPTargetMem1: m1.targetAFrac,
      counterfactualPTargetMem2: m2.targetAFrac,
      counterfactualPTargetMem0: m0.targetAFrac,
      counterfactualDeltaP: m1.targetAFrac - m2.targetAFrac,
      closedCavityDeltaP: Math.abs(cav1.targetAFrac - cav2.targetAFrac),
    }
  }

  return {
    plaqExplicitDim: plaq.explicitDim,
    plaqPhysicalGaussDim: plaq.physicalGaussDim,
    plaqUnitarityErr: plaq.unitarityErr,
    plaqGaussMaxCommErr: plaq.gaussMaxCommErr,
    plaqHamiltonianGaussCommErr: plaq.hamiltonianGaussCommErr,
    plaqGaussMinDistFromId: plaq.gaussMinDistFromId,
    plaqGaussMinPairwiseDist: plaq.gaussMinPairwiseDist,
    plaqGaussProductErr: plaq.gaussProductErr,
    bag2dPlaquette: evalDim(2, 4, 4),
    bag3dTetrahedron: evalDim(3, 4, 6),
  }
}

// ============================================================================
// Part 1B: Post-Reflection 4D (3D Husk {4,3,4} + b=3, D=4 Tree) Continuity
// ============================================================================

function groverUnitaryMatrix(n: number): Complex64[][] {
  const diag = 1 - 2 / n
  const off = -2 / n
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => cNew(i === j ? diag : off, 0)),
  )
}

function matrixUnitarityErr(mat: readonly (readonly Complex64[])[]): number {
  const n = mat.length
  let sq = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let s = cNew(0, 0)
      for (let k = 0; k < n; k++) {
        s = cAdd(s, cMul(cConj(mat[k]![i]!), mat[k]![j]!))
      }
      const target = i === j ? cNew(1, 0) : cNew(0, 0)
      sq += cNormSq(cSub(s, target))
    }
  }
  return Math.sqrt(sq)
}

interface TreeSystemMetrics {
  readonly totalProbMaxErr: number
  readonly continuityMaxErr: number
  readonly maxJBulkIn: number
  readonly postReflectionJBulkInMean: number
  readonly finalHuskMass: number
  readonly finalBulkMass: number
  readonly lateOriginRevival: number
  readonly lateHuskMassMean: number
  readonly originTrace: readonly number[]
}

function buildHuskNeighbors(lHusk: number): Int32Array {
  const nHusk = lHusk * lHusk * lHusk
  const nbrTable = new Int32Array(nHusk * 6)
  for (let idx = 0; idx < nHusk; idx++) {
    const x = idx % lHusk
    const y = Math.floor(idx / lHusk) % lHusk
    const z = Math.floor(idx / (lHusk * lHusk))
    nbrTable[idx * 6 + 0] = ((x + 1) % lHusk) + y * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 1] = ((x + lHusk - 1) % lHusk) + y * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 2] = x + ((y + 1) % lHusk) * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 3] = x + ((y + lHusk - 1) % lHusk) * lHusk + z * lHusk * lHusk
    nbrTable[idx * 6 + 4] = x + y * lHusk + ((z + 1) % lHusk) * lHusk * lHusk
    nbrTable[idx * 6 + 5] = x + y * lHusk + ((z + lHusk - 1) % lHusk) * lHusk * lHusk
  }
  return nbrTable
}

function runBranchingTree4D(
  s24Re: Float64Array,
  s24Im: Float64Array,
  nbrTable: Int32Array,
  nHusk: number,
  tBeats: number,
  lateStart: number,
  dephaseW: number,
): TreeSystemMetrics {
  const nNodes = 121
  const nInterior = 40
  const nTrees = nHusk * 18

  const twoPi3 = (2 * Math.PI) / 3
  const phiGold = 0.6180339887498949
  const phRe = new Float64Array(nInterior * 3).fill(1)
  const phIm = new Float64Array(nInterior * 3)
  if (dephaseW !== 0) {
    for (let u = 0; u < nInterior; u++) {
      for (let j = 0; j < 3; j++) {
        const ang = dephaseW * (j * twoPi3 + (u + 1) * phiGold)
        phRe[u * 3 + j] = Math.cos(ang)
        phIm[u * 3 + j] = Math.sin(ang)
      }
    }
  }

  let huskRe = new Float64Array(nHusk * 24)
  let huskIm = new Float64Array(nHusk * 24)
  const huskPostRe = new Float64Array(nHusk * 24)
  const huskPostIm = new Float64Array(nHusk * 24)
  let huskNextRe = new Float64Array(nHusk * 24)
  let huskNextIm = new Float64Array(nHusk * 24)

  let downRe = new Float64Array(nTrees * nNodes)
  let downIm = new Float64Array(nTrees * nNodes)
  let downNextRe = new Float64Array(nTrees * nNodes)
  let downNextIm = new Float64Array(nTrees * nNodes)

  let upRe = new Float64Array(nTrees * nNodes)
  let upIm = new Float64Array(nTrees * nNodes)
  let upNextRe = new Float64Array(nTrees * nNodes)
  let upNextIm = new Float64Array(nTrees * nNodes)

  const initAmp = 1 / Math.sqrt(6)
  for (let p = 0; p < 6; p++) huskRe[p] = initAmp

  const rhoBefore = new Float64Array(nHusk)
  const jHuskOut = new Float64Array(nHusk)
  const jHuskIn = new Float64Array(nHusk)
  const jBulkOut = new Float64Array(nHusk)
  const jBulkIn = new Float64Array(nHusk)

  let maxProbErr = 0
  let maxContErr = 0
  let maxJBulkIn = 0
  let postRefBulkInSum = 0
  let lateOrigSum = 0
  let lateHuskSum = 0
  let lateCnt = 0
  const originTrace: number[] = []

  for (let t = 0; t < tBeats; t++) {
    for (let x = 0; x < nHusk; x++) {
      const base = x * 24
      let s = 0
      for (let p = 0; p < 24; p++) {
        const r = huskRe[base + p]!
        const im = huskIm[base + p]!
        s += r * r + im * im
      }
      rhoBefore[x] = s

      for (let p = 0; p < 24; p++) {
        let re = 0
        let im = 0
        const rOff = p * 24
        for (let q = 0; q < 24; q++) {
          const sr = s24Re[rOff + q]!
          const si = s24Im[rOff + q]!
          const hr = huskRe[base + q]!
          const hi = huskIm[base + q]!
          re += sr * hr - si * hi
          im += sr * hi + si * hr
        }
        huskPostRe[base + p] = re
        huskPostIm[base + p] = im
      }
    }

    jHuskOut.fill(0)
    jHuskIn.fill(0)
    jBulkOut.fill(0)
    jBulkIn.fill(0)

    for (let x = 0; x < nHusk; x++) {
      const hBase = x * 24
      for (let p = 0; p < 6; p++) {
        const ar = huskPostRe[hBase + p]!
        const ai = huskPostIm[hBase + p]!
        const flux = ar * ar + ai * ai
        jHuskOut[x] = jHuskOut[x]! + flux
        const nx = nbrTable[x * 6 + p]!
        const dst = nx * 24 + (p ^ 1)
        huskNextRe[dst] = ar
        huskNextIm[dst] = ai
        jHuskIn[nx] = jHuskIn[nx]! + flux
      }

      let bOut = 0
      let bIn = 0
      for (let k = 0; k < 18; k++) {
        const treeOff = (x * 18 + k) * nNodes
        const or = huskPostRe[hBase + 6 + k]!
        const oi = huskPostIm[hBase + 6 + k]!
        bOut += or * or + oi * oi
        downNextRe[treeOff] = or
        downNextIm[treeOff] = oi

        for (let u = 0; u < nInterior; u++) {
          const iu = treeOff + u
          const c0 = treeOff + 3 * u + 1
          const c1 = c0 + 1
          const c2 = c0 + 2

          const apr = downRe[iu]!
          const api = downIm[iu]!
          const a0r = upRe[c0]!
          const a0i = upIm[c0]!
          const a1r = upRe[c1]!
          const a1i = upIm[c1]!
          const a2r = upRe[c2]!
          const a2i = upIm[c2]!

          const hsr = 0.5 * (apr + a0r + a1r + a2r)
          const hsi = 0.5 * (api + a0i + a1i + a2i)

          const opr = hsr - apr
          const opi = hsi - api
          if (u === 0) {
            huskNextRe[hBase + 6 + k] = opr
            huskNextIm[hBase + 6 + k] = opi
            bIn += opr * opr + opi * opi
          } else {
            upNextRe[iu] = opr
            upNextIm[iu] = opi
          }

          const pOff = u * 3
          const d0r = hsr - a0r
          const d0i = hsi - a0i
          downNextRe[c0] = d0r * phRe[pOff]! - d0i * phIm[pOff]!
          downNextIm[c0] = d0r * phIm[pOff]! + d0i * phRe[pOff]!

          const d1r = hsr - a1r
          const d1i = hsi - a1i
          downNextRe[c1] = d1r * phRe[pOff + 1]! - d1i * phIm[pOff + 1]!
          downNextIm[c1] = d1r * phIm[pOff + 1]! + d1i * phRe[pOff + 1]!

          const d2r = hsr - a2r
          const d2i = hsi - a2i
          downNextRe[c2] = d2r * phRe[pOff + 2]! - d2i * phIm[pOff + 2]!
          downNextIm[c2] = d2r * phIm[pOff + 2]! + d2i * phRe[pOff + 2]!
        }

        for (let u = nInterior; u < nNodes; u++) {
          const iu = treeOff + u
          upNextRe[iu] = -downRe[iu]!
          upNextIm[iu] = -downIm[iu]!
        }
      }
      jBulkOut[x] = bOut
      jBulkIn[x] = bIn
    }

    let totHusk = 0
    let totJIn = 0
    for (let x = 0; x < nHusk; x++) {
      const hBase = x * 24
      let rhoAfter = 0
      for (let p = 0; p < 24; p++) {
        const r = huskNextRe[hBase + p]!
        const im = huskNextIm[hBase + p]!
        rhoAfter += r * r + im * im
      }
      totHusk += rhoAfter
      totJIn += jBulkIn[x]!
      const contRes = Math.abs(
        rhoAfter - rhoBefore[x]! + (jHuskOut[x]! - jHuskIn[x]!) + (jBulkOut[x]! - jBulkIn[x]!),
      )
      if (contRes > maxContErr) maxContErr = contRes
    }
    if (totJIn > maxJBulkIn) maxJBulkIn = totJIn

    let totBulk = 0
    for (let tIdx = 0; tIdx < nTrees; tIdx++) {
      const off = tIdx * nNodes
      let treeMass = 0
      for (let u = 0; u < nNodes; u++) {
        const dr = downNextRe[off + u]!
        const di = downNextIm[off + u]!
        treeMass += dr * dr + di * di
      }
      for (let u = 1; u < nNodes; u++) {
        const ur = upNextRe[off + u]!
        const ui = upNextIm[off + u]!
        treeMass += ur * ur + ui * ui
      }
      totBulk += treeMass
    }
    const probErr = Math.abs(totHusk + totBulk - 1)
    if (probErr > maxProbErr) maxProbErr = probErr

    const thr = huskRe
    huskRe = huskNextRe
    huskNextRe = thr
    const thi = huskIm
    huskIm = huskNextIm
    huskNextIm = thi
    const tdr = downRe
    downRe = downNextRe
    downNextRe = tdr
    const tdi = downIm
    downIm = downNextIm
    downNextIm = tdi
    const tur = upRe
    upRe = upNextRe
    upNextRe = tur
    const tui = upIm
    upIm = upNextIm
    upNextIm = tui

    let origMass = 0
    for (let p = 0; p < 24; p++) origMass += huskRe[p]! * huskRe[p]! + huskIm[p]! * huskIm[p]!
    originTrace.push(origMass)
    if (t >= lateStart) {
      lateOrigSum += origMass
      lateHuskSum += totHusk
      postRefBulkInSum += totJIn
      lateCnt++
    }
  }

  let finalHusk = 0
  for (let i = 0; i < nHusk * 24; i++) finalHusk += huskRe[i]! * huskRe[i]! + huskIm[i]! * huskIm[i]!
  let finalBulk = 0
  for (let tIdx = 0; tIdx < nTrees; tIdx++) {
    const off = tIdx * nNodes
    let treeMass = 0
    for (let u = 0; u < nNodes; u++) {
      treeMass += downRe[off + u]! * downRe[off + u]! + downIm[off + u]! * downIm[off + u]!
    }
    for (let u = 1; u < nNodes; u++) {
      treeMass += upRe[off + u]! * upRe[off + u]! + upIm[off + u]! * upIm[off + u]!
    }
    finalBulk += treeMass
  }

  return {
    totalProbMaxErr: maxProbErr,
    continuityMaxErr: maxContErr,
    maxJBulkIn,
    postReflectionJBulkInMean: postRefBulkInSum / lateCnt,
    finalHuskMass: finalHusk,
    finalBulkMass: finalBulk,
    lateOriginRevival: lateOrigSum / lateCnt,
    lateHuskMassMean: lateHuskSum / lateCnt,
    originTrace,
  }
}

function runUnbranched1DBulk4D(
  s24Re: Float64Array,
  s24Im: Float64Array,
  nbrTable: Int32Array,
  nHusk: number,
  tBeats: number,
  lateStart: number,
): TreeSystemMetrics {
  const nShells = 5
  const nChains = nHusk * 18
  const s3Half = Math.sqrt(3) * 0.5

  let huskRe = new Float64Array(nHusk * 24)
  let huskIm = new Float64Array(nHusk * 24)
  const huskPostRe = new Float64Array(nHusk * 24)
  const huskPostIm = new Float64Array(nHusk * 24)
  let huskNextRe = new Float64Array(nHusk * 24)
  let huskNextIm = new Float64Array(nHusk * 24)

  let downRe = new Float64Array(nChains * nShells)
  let downIm = new Float64Array(nChains * nShells)
  let downNextRe = new Float64Array(nChains * nShells)
  let downNextIm = new Float64Array(nChains * nShells)

  let upRe = new Float64Array(nChains * nShells)
  let upIm = new Float64Array(nChains * nShells)
  let upNextRe = new Float64Array(nChains * nShells)
  let upNextIm = new Float64Array(nChains * nShells)

  const initAmp = 1 / Math.sqrt(6)
  for (let p = 0; p < 6; p++) huskRe[p] = initAmp

  let maxProbErr = 0
  let maxJBulkIn = 0
  let postRefBulkInSum = 0
  let lateOrigSum = 0
  let lateHuskSum = 0
  let lateCnt = 0
  const originTrace: number[] = []

  for (let t = 0; t < tBeats; t++) {
    for (let x = 0; x < nHusk; x++) {
      const base = x * 24
      for (let p = 0; p < 24; p++) {
        let re = 0
        let im = 0
        const rOff = p * 24
        for (let q = 0; q < 24; q++) {
          const sr = s24Re[rOff + q]!
          const si = s24Im[rOff + q]!
          const hr = huskRe[base + q]!
          const hi = huskIm[base + q]!
          re += sr * hr - si * hi
          im += sr * hi + si * hr
        }
        huskPostRe[base + p] = re
        huskPostIm[base + p] = im
      }
    }

    let totJIn = 0
    for (let x = 0; x < nHusk; x++) {
      const hBase = x * 24
      for (let p = 0; p < 6; p++) {
        const nx = nbrTable[x * 6 + p]!
        const dst = nx * 24 + (p ^ 1)
        huskNextRe[dst] = huskPostRe[hBase + p]!
        huskNextIm[dst] = huskPostIm[hBase + p]!
      }
      for (let k = 0; k < 18; k++) {
        const off = (x * 18 + k) * nShells
        downNextRe[off] = huskPostRe[hBase + 6 + k]!
        downNextIm[off] = huskPostIm[hBase + 6 + k]!

        for (let d = 0; d < 4; d++) {
          const apr = downRe[off + d]!
          const api = downIm[off + d]!
          const acr = upRe[off + d + 1]!
          const aci = upIm[off + d + 1]!

          const opr = -0.5 * apr + s3Half * acr
          const opi = -0.5 * api + s3Half * aci
          const ocr = s3Half * apr + 0.5 * acr
          const oci = s3Half * api + 0.5 * aci

          if (d === 0) {
            huskNextRe[hBase + 6 + k] = opr
            huskNextIm[hBase + 6 + k] = opi
            totJIn += opr * opr + opi * opi
          } else {
            upNextRe[off + d] = opr
            upNextIm[off + d] = opi
          }
          downNextRe[off + d + 1] = ocr
          downNextIm[off + d + 1] = oci
        }
        upNextRe[off + 4] = -downRe[off + 4]!
        upNextIm[off + 4] = -downIm[off + 4]!
      }
    }
    if (totJIn > maxJBulkIn) maxJBulkIn = totJIn

    let totHusk = 0
    for (let i = 0; i < nHusk * 24; i++) {
      totHusk += huskNextRe[i]! * huskNextRe[i]! + huskNextIm[i]! * huskNextIm[i]!
    }
    let totBulk = 0
    for (let c = 0; c < nChains; c++) {
      const off = c * nShells
      for (let d = 0; d < nShells; d++) {
        totBulk +=
          downNextRe[off + d]! * downNextRe[off + d]! +
          downNextIm[off + d]! * downNextIm[off + d]!
      }
      for (let d = 1; d < nShells; d++) {
        totBulk +=
          upNextRe[off + d]! * upNextRe[off + d]! + upNextIm[off + d]! * upNextIm[off + d]!
      }
    }
    const probErr = Math.abs(totHusk + totBulk - 1)
    if (probErr > maxProbErr) maxProbErr = probErr

    const thr = huskRe
    huskRe = huskNextRe
    huskNextRe = thr
    const thi = huskIm
    huskIm = huskNextIm
    huskNextIm = thi
    const tdr = downRe
    downRe = downNextRe
    downNextRe = tdr
    const tdi = downIm
    downIm = downNextIm
    downNextIm = tdi
    const tur = upRe
    upRe = upNextRe
    upNextRe = tur
    const tui = upIm
    upIm = upNextIm
    upNextIm = tui

    let origMass = 0
    for (let p = 0; p < 24; p++) origMass += huskRe[p]! * huskRe[p]! + huskIm[p]! * huskIm[p]!
    originTrace.push(origMass)
    if (t >= lateStart) {
      lateOrigSum += origMass
      lateHuskSum += totHusk
      postRefBulkInSum += totJIn
      lateCnt++
    }
  }

  let finalHusk = 0
  for (let i = 0; i < nHusk * 24; i++) finalHusk += huskRe[i]! * huskRe[i]! + huskIm[i]! * huskIm[i]!
  let finalBulk = 0
  for (let c = 0; c < nChains; c++) {
    const off = c * nShells
    for (let d = 0; d < nShells; d++) {
      finalBulk += downRe[off + d]! * downRe[off + d]! + downIm[off + d]! * downIm[off + d]!
    }
    for (let d = 1; d < nShells; d++) {
      finalBulk += upRe[off + d]! * upRe[off + d]! + upIm[off + d]! * upIm[off + d]!
    }
  }

  return {
    totalProbMaxErr: maxProbErr,
    continuityMaxErr: 0,
    maxJBulkIn,
    postReflectionJBulkInMean: postRefBulkInSum / lateCnt,
    finalHuskMass: finalHusk,
    finalBulkMass: finalBulk,
    lateOriginRevival: lateOrigSum / lateCnt,
    lateHuskMassMean: lateHuskSum / lateCnt,
    originTrace,
  }
}

export interface Part1FourDHuskBulkResult {
  readonly huskSideL: number
  readonly huskSites: number
  readonly bulkBranchingB: number
  readonly bulkDepthD: number
  readonly bulkTreeNodesPerPort: number
  readonly totalSimulatedBulkNodes: number
  readonly tBeats: number
  readonly lateWindowStart: number
  readonly coin24UnitarityErr: number
  readonly treeG4UnitarityErr: number
  readonly totalProbMaxErr: number
  readonly continuityMaxErr: number
  readonly maxJBulkIn: number
  readonly postReflectionJBulkInMean: number
  readonly finalHuskMass: number
  readonly finalBulkMass: number
  readonly phasedTreeLateOriginRevival: number
  readonly phasedTreeLateHuskMassMean: number
  readonly unbranched1dLateOriginRevival: number
  readonly unbranched1dLateHuskMassMean: number
  readonly unphasedTreeLateOriginRevival: number
  readonly unphasedVs1dCollapseMaxDiff: number
  readonly closed3dCavityLateOriginRevival: number
  readonly revivalSuppressionVs1dBulk: number
  readonly revivalSuppressionVsClosedCavity: number
}

export function runPart1FourDHuskBulk(
  smoke: boolean,
  nonUnitaryDamp = 1.0,
): Part1FourDHuskBulkResult {
  const lHusk = 4
  const nHusk = lHusk * lHusk * lHusk
  const bBranch = 3
  const dBulk = 4
  const treeNodesPerPort = 121
  const tBeats = smoke ? 28 : 40
  const lateStart = 10

  const s24 = groverUnitaryMatrix(24)
  const bulkPhase = cPolar(1, 0.35)
  for (let p = 6; p < 24; p++) {
    for (let q = 0; q < 24; q++) {
      s24[p]![q] = cMul(s24[p]![q]!, bulkPhase)
    }
  }
  if (nonUnitaryDamp !== 1.0) {
    for (let p = 0; p < 24; p++) {
      for (let q = 0; q < 24; q++) {
        s24[p]![q] = cScale(s24[p]![q]!, nonUnitaryDamp)
      }
    }
  }
  const s6 = groverUnitaryMatrix(6)
  const coin24Err = matrixUnitarityErr(s24)

  const g4 = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cNew(i === j ? -0.5 : 0.5, 0)),
  )
  const g4Err = matrixUnitarityErr(g4)

  const s24Re = new Float64Array(24 * 24)
  const s24Im = new Float64Array(24 * 24)
  for (let p = 0; p < 24; p++) {
    for (let q = 0; q < 24; q++) {
      s24Re[p * 24 + q] = s24[p]![q]!.re
      s24Im[p * 24 + q] = s24[p]![q]!.im
    }
  }
  const s6Re = new Float64Array(6 * 6)
  for (let p = 0; p < 6; p++) {
    for (let q = 0; q < 6; q++) s6Re[p * 6 + q] = s6[p]![q]!.re
  }

  const nbrTable = buildHuskNeighbors(lHusk)
  const phased = runBranchingTree4D(s24Re, s24Im, nbrTable, nHusk, tBeats, lateStart, 1.0)
  const unbranched = runUnbranched1DBulk4D(s24Re, s24Im, nbrTable, nHusk, tBeats, lateStart)
  const unphased = runBranchingTree4D(s24Re, s24Im, nbrTable, nHusk, tBeats, lateStart, 0.0)

  let unphasedVs1dMaxDiff = 0
  for (let t = 0; t < tBeats; t++) {
    const d = Math.abs(unphased.originTrace[t]! - unbranched.originTrace[t]!)
    if (d > unphasedVs1dMaxDiff) unphasedVs1dMaxDiff = d
  }

  let cavRe = new Float64Array(nHusk * 6)
  let cavNextRe = new Float64Array(nHusk * 6)
  const cavPostRe = new Float64Array(nHusk * 6)
  const initAmp = 1 / Math.sqrt(6)
  for (let p = 0; p < 6; p++) cavRe[p] = initAmp

  let cavLateSum = 0
  let cavCnt = 0
  for (let t = 0; t < tBeats; t++) {
    for (let x = 0; x < nHusk; x++) {
      const cBase = x * 6
      for (let p = 0; p < 6; p++) {
        let re = 0
        const rOff = p * 6
        for (let q = 0; q < 6; q++) re += s6Re[rOff + q]! * cavRe[cBase + q]!
        cavPostRe[cBase + p] = re
      }
    }
    for (let x = 0; x < nHusk; x++) {
      const cBase = x * 6
      for (let p = 0; p < 6; p++) {
        const nx = nbrTable[cBase + p]!
        cavNextRe[nx * 6 + (p ^ 1)] = cavPostRe[cBase + p]!
      }
    }
    const tc = cavRe
    cavRe = cavNextRe
    cavNextRe = tc
    if (t >= lateStart) {
      let orig = 0
      for (let p = 0; p < 6; p++) orig += cavRe[p]! * cavRe[p]!
      cavLateSum += orig
      cavCnt++
    }
  }
  const cavRev = cavLateSum / cavCnt

  return {
    huskSideL: lHusk,
    huskSites: nHusk,
    bulkBranchingB: bBranch,
    bulkDepthD: dBulk,
    bulkTreeNodesPerPort: treeNodesPerPort,
    totalSimulatedBulkNodes: nHusk * 18 * treeNodesPerPort,
    tBeats,
    lateWindowStart: lateStart,
    coin24UnitarityErr: coin24Err,
    treeG4UnitarityErr: g4Err,
    totalProbMaxErr: phased.totalProbMaxErr,
    continuityMaxErr: phased.continuityMaxErr,
    maxJBulkIn: phased.maxJBulkIn,
    postReflectionJBulkInMean: phased.postReflectionJBulkInMean,
    finalHuskMass: phased.finalHuskMass,
    finalBulkMass: phased.finalBulkMass,
    phasedTreeLateOriginRevival: phased.lateOriginRevival,
    phasedTreeLateHuskMassMean: phased.lateHuskMassMean,
    unbranched1dLateOriginRevival: unbranched.lateOriginRevival,
    unbranched1dLateHuskMassMean: unbranched.lateHuskMassMean,
    unphasedTreeLateOriginRevival: unphased.lateOriginRevival,
    unphasedVs1dCollapseMaxDiff: unphasedVs1dMaxDiff,
    closed3dCavityLateOriginRevival: cavRev,
    revivalSuppressionVs1dBulk:
      unbranched.lateOriginRevival / Math.max(phased.lateOriginRevival, 1e-15),
    revivalSuppressionVsClosedCavity: cavRev / Math.max(phased.lateOriginRevival, 1e-15),
  }
}

// ============================================================================
// Part 2: Genuine 9-Component A_4 Sym^2_0(R^4) & Synchronous Parallel Sync
// ============================================================================

type Quat = readonly [number, number, number, number]
type Mat3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
]
type Mat4 = [
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
]

const A4_QUATS: readonly Quat[] = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [0.5, 0.5, 0.5, 0.5],
  [0.5, 0.5, 0.5, -0.5],
  [0.5, 0.5, -0.5, 0.5],
  [0.5, 0.5, -0.5, -0.5],
  [0.5, -0.5, 0.5, 0.5],
  [0.5, -0.5, 0.5, -0.5],
  [0.5, -0.5, -0.5, 0.5],
  [0.5, -0.5, -0.5, -0.5],
]

const BARE_QUAD_Q0: Mat4 = [
  [0.5, 0.5, 0, 0],
  [0.5, 0.5, 0, 0],
  [0, 0, -0.5, 0],
  [0, 0, 0, -0.5],
]

function quatMul(p: Quat, q: Quat): Quat {
  return [
    p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
    p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
    p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
    p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
  ]
}

function quatLeftMat(q: Quat): Mat4 {
  const [a, b, c, d] = q
  return [
    [a, -b, -c, -d],
    [b, a, -d, c],
    [c, d, a, -b],
    [d, -c, b, a],
  ]
}

function quatToSo3(q: Quat): Mat3 {
  const [a, b, c, d] = q
  return [
    [1 - 2 * (c * c + d * d), 2 * (b * c - a * d), 2 * (b * d + a * c)],
    [2 * (b * c + a * d), 1 - 2 * (b * b + d * d), 2 * (c * d - a * b)],
    [2 * (b * d - a * c), 2 * (c * d + a * b), 1 - 2 * (b * b + c * c)],
  ]
}

function so3ToQuat(r: Mat3): Quat {
  const tr = r[0][0] + r[1][1] + r[2][2]
  let a: number
  let b: number
  let c: number
  let d: number
  if (tr > 0) {
    const s = 2 * Math.sqrt(tr + 1)
    a = 0.25 * s
    b = (r[2][1] - r[1][2]) / s
    c = (r[0][2] - r[2][0]) / s
    d = (r[1][0] - r[0][1]) / s
  } else if (r[0][0] > r[1][1] && r[0][0] > r[2][2]) {
    const s = 2 * Math.sqrt(1 + r[0][0] - r[1][1] - r[2][2])
    a = (r[2][1] - r[1][2]) / s
    b = 0.25 * s
    c = (r[0][1] + r[1][0]) / s
    d = (r[0][2] + r[2][0]) / s
  } else if (r[1][1] > r[2][2]) {
    const s = 2 * Math.sqrt(1 + r[1][1] - r[0][0] - r[2][2])
    a = (r[0][2] - r[2][0]) / s
    b = (r[0][1] + r[1][0]) / s
    c = 0.25 * s
    d = (r[1][2] + r[2][1]) / s
  } else {
    const s = 2 * Math.sqrt(1 + r[2][2] - r[0][0] - r[1][1])
    a = (r[1][0] - r[0][1]) / s
    b = (r[0][2] + r[2][0]) / s
    c = (r[1][2] + r[2][1]) / s
    d = 0.25 * s
  }
  const n = Math.sqrt(a * a + b * b + c * c + d * d)
  return [a / n, b / n, c / n, d / n]
}

function conjQuad4D(q: Quat, mat: Mat4): Mat4 {
  const l = quatLeftMat(q)
  const tmp: Mat4 = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += l[i]![k]! * mat[k]![j]!
      tmp[i]![j] = s
    }
  }
  const out: Mat4 = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += tmp[i]![k]! * l[j]![k]!
      out[i]![j] = s
    }
  }
  return out
}

function polarSo3(m: Mat3, fallback: Mat3): Mat3 {
  const detM =
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])

  const a: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = 0
      for (let k = 0; k < 3; k++) s += m[k]![i]! * m[k]![j]!
      a[i]![j] = s
    }
  }
  const v: Mat3 = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  for (let iter = 0; iter < 40; iter++) {
    let maxVal = 0
    let p = 0
    let q = 1
    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 3; j++) {
        const av = Math.abs(a[i]![j]!)
        if (av > maxVal) {
          maxVal = av
          p = i
          q = j
        }
      }
    }
    if (maxVal < 1e-15) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const diff = aqq - app
    const tau = diff / (2 * apq)
    const t =
      tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    a[p]![p] = app - t * apq
    a[q]![q] = aqq + t * apq
    a[p]![q] = 0
    a[q]![p] = 0
    for (let r = 0; r < 3; r++) {
      if (r !== p && r !== q) {
        const arp = a[r]![p]!
        const arq = a[r]![q]!
        const nrp = c * arp - s * arq
        const nrq = s * arp + c * arq
        a[r]![p] = nrp
        a[p]![r] = nrp
        a[r]![q] = nrq
        a[q]![r] = nrq
      }
      const vrp = v[r]![p]!
      const vrq = v[r]![q]!
      v[r]![p] = c * vrp - s * vrq
      v[r]![q] = s * vrp + c * vrq
    }
  }

  const eigs = [
    { val: a[0][0], col: 0 },
    { val: a[1][1], col: 1 },
    { val: a[2][2], col: 2 },
  ].sort((x, y) => y.val - x.val)
  if (eigs[2]!.val < 1e-18) return fallback

  const scales = [
    1 / Math.sqrt(eigs[0]!.val),
    1 / Math.sqrt(eigs[1]!.val),
    (detM >= 0 ? 1 : -1) / Math.sqrt(eigs[2]!.val),
  ]
  const pinv: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = 0
      for (let k = 0; k < 3; k++) {
        const col = eigs[k]!.col
        s += v[i]![col]! * scales[k]! * v[j]![col]!
      }
      pinv[i]![j] = s
    }
  }
  const u: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = 0
      for (let k = 0; k < 3; k++) s += m[i]![k]! * pinv[k]![j]!
      u[i]![j] = s
    }
  }
  return u
}

function verifyA4GroupAnd9CompSym20(): {
  readonly maxErr: number
  readonly nonAbelianPairs: number
} {
  const basis: Mat4[] = [
    [
      [1, 0, 0, 0],
      [0, -1, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, -1, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, -1],
    ],
  ]
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      const bo: Mat4 = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]
      bo[mu]![nu] = 1
      bo[nu]![mu] = 1
      basis.push(bo)
    }
  }

  let maxErr = 0
  for (const b of basis) {
    const acc: Mat4 = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    for (const q of A4_QUATS) {
      const cq = conjQuad4D(q, b)
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) acc[i]![j] = acc[i]![j]! + cq[i]![j]! / 12
      }
    }
    let sq = 0
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) sq += acc[i]![j]! * acc[i]![j]!
    }
    const err = Math.sqrt(sq)
    if (err > maxErr) maxErr = err
  }

  let nonComm = 0
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      const pq = quatMul(A4_QUATS[i]!, A4_QUATS[j]!)
      const qp = quatMul(A4_QUATS[j]!, A4_QUATS[i]!)
      const dot = Math.abs(pq[0] * qp[0] + pq[1] * qp[1] + pq[2] * qp[2] + pq[3] * qp[3])
      if (Math.abs(1 - dot) > 1e-9) nonComm++
    }
  }
  return { maxErr, nonAbelianPairs: nonComm }
}

function buildD4Lattice128(): number[][] {
  const l = 4
  const coords: [number, number, number, number][] = []
  const coordToIdx = new Map<string, number>()
  for (let x0 = 0; x0 < l; x0++) {
    for (let x1 = 0; x1 < l; x1++) {
      for (let x2 = 0; x2 < l; x2++) {
        for (let x3 = 0; x3 < l; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            const id = coords.length
            coords.push([x0, x1, x2, x3])
            coordToIdx.set(`${x0},${x1},${x2},${x3}`, id)
          }
        }
      }
    }
  }
  const roots: [number, number, number, number][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          roots.push(v)
        }
      }
    }
  }
  const mod4 = (n: number): number => ((n % 4) + 4) % 4
  return coords.map((c) =>
    roots.map((r) => {
      const key = `${mod4(c[0] + r[0])},${mod4(c[1] + r[1])},${mod4(c[2] + r[2])},${mod4(c[3] + r[3])}`
      return coordToIdx.get(key)!
    }),
  )
}

function continuousLyapunovEnergy(adj: readonly (readonly number[])[], rots: readonly Mat3[]): number {
  let e = 0
  for (let u = 0; u < adj.length; u++) {
    const ru = rots[u]!
    for (const v of adj[u]!) {
      if (u < v) {
        const rv = rots[v]!
        let tr = 0
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) tr += ru[i]![j]! * rv[i]![j]!
        }
        e += Math.max(0, 3 - tr)
      }
    }
  }
  return e
}

function nearestA4Frame(r: Mat3, a4So3: readonly Mat3[]): number {
  let bestG = 0
  let bestTr = -1e9
  for (let g = 0; g < 12; g++) {
    const rg = a4So3[g]!
    let tr = 0
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) tr += r[i]![j]! * rg[i]![j]!
    }
    if (tr > bestTr) {
      bestTr = tr
      bestG = g
    }
  }
  return bestG
}

function countDisagreeingEdges(adj: readonly (readonly number[])[], state: readonly number[]): number {
  let count = 0
  for (let u = 0; u < adj.length; u++) {
    for (const v of adj[u]!) {
      if (u < v && state[u]! !== state[v]!) count++
    }
  }
  return count
}

function maxClusterFraction(state: readonly number[]): number {
  const counts = new Int32Array(12)
  for (const g of state) {
    const idx = g % 12
    counts[idx] = counts[idx]! + 1
  }
  let mx = 0
  for (let i = 0; i < 12; i++) if (counts[i]! > mx) mx = counts[i]!
  return mx / state.length
}

interface LiveA4LatticeRun {
  readonly initialDisagreementEdges: number
  readonly finalDisagreementEdges: number
  readonly initialLyapunovEnergy: number
  readonly finalLyapunovEnergy: number
  readonly lyapunovMonotoneViolations: number
  readonly spontaneousLockBeat: number
  readonly lockedSyncFraction: number
  readonly maxSiteAnisoNorm: number
  readonly meanHalfNormSq: number
}

function runLiveA4Lattice(
  adj: readonly (readonly number[])[],
  initFrames: readonly number[],
  a4So3: readonly Mat3[],
  tTotal: number,
  tLockEval: number,
  disableSync: boolean,
  cycleStride: number,
  sigmaJitter: number,
  jitterSeed: bigint,
): LiveA4LatticeRun {
  const nSites = adj.length
  const tStartEval = tTotal - tLockEval
  const alpha = 0.5

  let rots: Mat3[] = initFrames.map((g) => a4So3[g]!)
  let nextRots: Mat3[] = rots.slice()
  const initDisagree = countDisagreeingEdges(adj, initFrames)
  const initEnergy = continuousLyapunovEnergy(adj, rots)

  let prevEnergy = initEnergy
  let lyapViolations = 0
  let lockBeat: number | null = null
  const siteQuadSum: Float64Array[] = Array.from({ length: nSites }, () => new Float64Array(16))
  const rngJ = new SplitMix64(jitterSeed)
  const halfWidth = Math.sqrt(3) * sigmaJitter

  for (let t = 0; t < tTotal; t++) {
    if (!disableSync) {
      for (let x = 0; x < nSites; x++) {
        const rx = rots[x]!
        const m: Mat3 = [
          [(1 - alpha) * rx[0][0], (1 - alpha) * rx[0][1], (1 - alpha) * rx[0][2]],
          [(1 - alpha) * rx[1][0], (1 - alpha) * rx[1][1], (1 - alpha) * rx[1][2]],
          [(1 - alpha) * rx[2][0], (1 - alpha) * rx[2][1], (1 - alpha) * rx[2][2]],
        ]
        const nbrs = adj[x]!
        const wNbr = alpha / nbrs.length
        for (const y of nbrs) {
          const ry = rots[y]!
          m[0][0] += wNbr * ry[0][0]
          m[0][1] += wNbr * ry[0][1]
          m[0][2] += wNbr * ry[0][2]
          m[1][0] += wNbr * ry[1][0]
          m[1][1] += wNbr * ry[1][1]
          m[1][2] += wNbr * ry[1][2]
          m[2][0] += wNbr * ry[2][0]
          m[2][1] += wNbr * ry[2][1]
          m[2][2] += wNbr * ry[2][2]
        }
        nextRots[x] = polarSo3(m, rx)
      }
      const tmp = rots
      rots = nextRots
      nextRots = tmp
    }

    const curEnergy = continuousLyapunovEnergy(adj, rots)
    if (curEnergy > prevEnergy + 1e-11) lyapViolations++
    prevEnergy = curEnergy
    if (lockBeat === null && curEnergy < 1e-6) lockBeat = t + 1

    if (t >= tStartEval) {
      const gCycle = A4_QUATS[(t * cycleStride) % 12]!
      for (let x = 0; x < nSites; x++) {
        const qx = so3ToQuat(rots[x]!)
        const qLive = quatMul(qx, gCycle)
        const q4 = conjQuad4D(qLive, BARE_QUAD_Q0)
        const w = sigmaJitter > 0 ? 1 + halfWidth * (2 * rngJ.nextF64() - 1) : 1
        const acc = siteQuadSum[x]!
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            acc[i * 4 + j] = acc[i * 4 + j]! + w * q4[i]![j]!
          }
        }
      }
    }
  }

  const snapped = rots.map((r) => nearestA4Frame(r, a4So3))
  const finalDisagree = countDisagreeingEdges(adj, snapped)

  let maxNorm = 0
  let halfSqSum = 0
  for (let x = 0; x < nSites; x++) {
    const acc = siteQuadSum[x]!
    let sq = 0
    for (let k = 0; k < 16; k++) {
      const val = acc[k]! / tLockEval
      sq += val * val
    }
    const norm = Math.sqrt(sq)
    if (norm > maxNorm) maxNorm = norm
    halfSqSum += 0.5 * sq
  }

  return {
    initialDisagreementEdges: initDisagree,
    finalDisagreementEdges: finalDisagree,
    initialLyapunovEnergy: initEnergy,
    finalLyapunovEnergy: prevEnergy,
    lyapunovMonotoneViolations: lyapViolations,
    spontaneousLockBeat: lockBeat ?? tTotal,
    lockedSyncFraction: maxClusterFraction(snapped),
    maxSiteAnisoNorm: maxNorm,
    meanHalfNormSq: halfSqSum / nSites,
  }
}

export interface JitterSweepRow {
  readonly sigmaJitter: number
  readonly empiricalAnisoVar: number
  readonly analyticalFloor: number
  readonly ratioEmpToFloor: number
  readonly breachesTargetEps: boolean
}

export interface Part2SpontaneousA4Result {
  readonly a4GroupOrder: number
  readonly a4NonabelianPairCount: number
  readonly a4Sym20Max9compAvgErr: number
  readonly d4SiteCount: number
  readonly d4Degree: number
  readonly tTotal: number
  readonly tLockEval: number
  readonly bareFixedFrameAnisoNorm: number
  readonly initialDisagreementEdges: number
  readonly finalDisagreementEdges: number
  readonly initialLyapunovEnergy: number
  readonly finalLyapunovEnergy: number
  readonly lyapunovMonotoneViolations: number
  readonly spontaneousLockBeat: number
  readonly lockedSyncFraction: number
  readonly lockedCycleMaxAnisoNorm: number
  readonly liveJitterAnisoVar: number
  readonly subcriticalFinalDisagreementEdges: number
  readonly subcriticalSyncFraction: number
  readonly targetEps: number
  readonly criticalJitterSigmaC: number
  readonly jitterSweep: readonly JitterSweepRow[]
}

export function runPart2SpontaneousA4Lorentz(
  smoke: boolean,
  disableSync = false,
  cycleStride = 1,
  liveJitterSigma = 0.0,
): Part2SpontaneousA4Result {
  const adj = buildD4Lattice128()
  const nSites = adj.length
  const tWarmup = 72
  const tLockEval = smoke ? 48 : 96
  const tTotal = tWarmup + tLockEval

  const a4So3: Mat3[] = A4_QUATS.map((q) => quatToSo3(q))
  const a4Check = verifyA4GroupAnd9CompSym20()

  const rngInit = new SplitMix64(0xa4d4202612090001n)
  const initFrames = Array.from({ length: nSites }, () => rngInit.nextUsize(12))

  const baseRun = runLiveA4Lattice(
    adj,
    initFrames,
    a4So3,
    tTotal,
    tLockEval,
    disableSync,
    cycleStride,
    liveJitterSigma,
    0xbeefa40000000001n,
  )

  const subcritRun = runLiveA4Lattice(
    adj,
    initFrames,
    a4So3,
    tTotal,
    tLockEval,
    true,
    1,
    0.0,
    0xbeefa40000000002n,
  )

  const epsTarget = 1e-4
  const sigmaC = Math.sqrt((4 * tLockEval * epsTarget) / 3)
  const sigmas = [0.0, 0.01, 0.05, 0.1, 0.25, 0.5]
  const jitterSweep: JitterSweepRow[] = []

  // Skip full 6-point jitter sweep on live mutant perturbations to keep mutant runtime fast
  const runSweep = !disableSync && cycleStride === 1 && liveJitterSigma === 0.0
  if (runSweep) {
    for (let idxS = 0; idxS < sigmas.length; idxS++) {
      const sigma = sigmas[idxS]!
      const jrun = runLiveA4Lattice(
        adj,
        initFrames,
        a4So3,
        tTotal,
        tLockEval,
        false,
        1,
        sigma,
        0xbeefa40000000001n + BigInt(idxS) * 997n,
      )
      const empVar = jrun.meanHalfNormSq
      const analFloor = (0.75 * sigma * sigma) / tLockEval
      jitterSweep.push({
        sigmaJitter: sigma,
        empiricalAnisoVar: empVar,
        analyticalFloor: analFloor,
        ratioEmpToFloor: analFloor > 0 ? empVar / analFloor : 1.0,
        breachesTargetEps: empVar > epsTarget,
      })
    }
  }

  return {
    a4GroupOrder: 12,
    a4NonabelianPairCount: a4Check.nonAbelianPairs,
    a4Sym20Max9compAvgErr: a4Check.maxErr,
    d4SiteCount: nSites,
    d4Degree: 24,
    tTotal,
    tLockEval,
    bareFixedFrameAnisoNorm: Math.sqrt(1.5),
    initialDisagreementEdges: baseRun.initialDisagreementEdges,
    finalDisagreementEdges: baseRun.finalDisagreementEdges,
    initialLyapunovEnergy: baseRun.initialLyapunovEnergy,
    finalLyapunovEnergy: baseRun.finalLyapunovEnergy,
    lyapunovMonotoneViolations: baseRun.lyapunovMonotoneViolations,
    spontaneousLockBeat: baseRun.spontaneousLockBeat,
    lockedSyncFraction: baseRun.lockedSyncFraction,
    lockedCycleMaxAnisoNorm: baseRun.maxSiteAnisoNorm,
    liveJitterAnisoVar: baseRun.meanHalfNormSq,
    subcriticalFinalDisagreementEdges: subcritRun.finalDisagreementEdges,
    subcriticalSyncFraction: subcritRun.lockedSyncFraction,
    targetEps: epsTarget,
    criticalJitterSigmaC: sigmaC,
    jitterSweep,
  }
}

// ============================================================================
// Part 3: Live Archival Human Intracranial CCEP PCI_st (OpenNeuro ds004370)
// ============================================================================

export interface PciMetrics {
  readonly pciSt: number
  readonly nComp: number
  readonly nSig: number
  readonly baseRms: number
  readonly respRms: number
  readonly rmsRatio: number
  readonly activeChFrac: number
  readonly participationRatio: number
}

export function computePciSt(
  baseMat: readonly (readonly number[])[],
  respMat: readonly (readonly number[])[],
  kSt = 1.2,
  minSnr = 1.1,
): PciMetrics {
  const nCh = baseMat.length
  const nBase = baseMat[0]!.length
  const nResp = respMat[0]!.length

  const a: number[][] = Array.from({ length: nCh }, () => new Array<number>(nCh).fill(0))
  for (let i = 0; i < nCh; i++) {
    const ri = respMat[i]!
    for (let j = i; j < nCh; j++) {
      const rj = respMat[j]!
      let s = 0
      for (let t = 0; t < nResp; t++) s += ri[t]! * rj[t]!
      const val = s / nResp
      a[i]![j] = val
      a[j]![i] = val
    }
  }
  const v: number[][] = Array.from({ length: nCh }, (_, i) => {
    const row = new Array<number>(nCh).fill(0)
    row[i] = 1
    return row
  })

  for (let iter = 0; iter < 80; iter++) {
    let maxVal = 0
    let p = 0
    let q = 1
    for (let i = 0; i < nCh; i++) {
      for (let j = i + 1; j < nCh; j++) {
        const av = Math.abs(a[i]![j]!)
        if (av > maxVal) {
          maxVal = av
          p = i
          q = j
        }
      }
    }
    if (maxVal < 1e-12) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const diff = aqq - app
    const tau = diff / (2 * apq)
    const t =
      tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    a[p]![p] = app - t * apq
    a[q]![q] = aqq + t * apq
    a[p]![q] = 0
    a[q]![p] = 0
    for (let r = 0; r < nCh; r++) {
      if (r !== p && r !== q) {
        const arp = a[r]![p]!
        const arq = a[r]![q]!
        const nrp = c * arp - s * arq
        const nrq = s * arp + c * arq
        a[r]![p] = nrp
        a[p]![r] = nrp
        a[r]![q] = nrq
        a[q]![r] = nrq
      }
      const vrp = v[r]![p]!
      const vrq = v[r]![q]!
      v[r]![p] = c * vrp - s * vrq
      v[r]![q] = s * vrp + c * vrq
    }
  }

  const eigs = Array.from({ length: nCh }, (_, i) => ({ val: Math.max(0, a[i]![i]!), idx: i })).sort(
    (x, y) => y.val - x.val,
  )
  const totalVar = eigs.reduce((acc, e) => acc + e.val, 0)
  const sumSqVar = eigs.reduce((acc, e) => acc + e.val * e.val, 0)
  const pr = sumSqVar > 1e-15 ? (totalVar * totalVar) / sumSqVar : 0

  let totB = 0
  let totR = 0
  let activeCh = 0
  for (let ch = 0; ch < nCh; ch++) {
    const bRow = baseMat[ch]!
    const rRow = respMat[ch]!
    let bSq = 0
    for (let t = 0; t < nBase; t++) bSq += bRow[t]! * bRow[t]!
    let rSq = 0
    for (let t = 0; t < nResp; t++) rSq += rRow[t]! * rRow[t]!
    totB += bSq
    totR += rSq
    const bR = Math.sqrt(bSq / nBase)
    const rR = Math.sqrt(rSq / nResp)
    if (bR > 1e-12 && rR / bR >= 2.0) activeCh++
  }
  const baseRms = Math.sqrt(totB / (nCh * nBase))
  const respRms = Math.sqrt(totR / (nCh * nResp))
  const rmsRatio = baseRms > 1e-12 ? respRms / baseRms : 0
  const activeChFrac = activeCh / nCh

  if (totalVar <= 1e-12) {
    return {
      pciSt: 0,
      nComp: 0,
      nSig: 0,
      baseRms,
      respRms,
      rmsRatio,
      activeChFrac,
      participationRatio: pr,
    }
  }

  let cumVar = 0
  let pciSt = 0
  let nComp = 0
  let nSig = 0

  for (const e of eigs) {
    if (nComp >= 10) break
    if (nComp > 0 && cumVar / totalVar >= 0.99) break
    cumVar += e.val
    nComp++

    const bProj = new Float64Array(nBase)
    const rProj = new Float64Array(nResp)
    for (let t = 0; t < nBase; t++) {
      let s = 0
      for (let ch = 0; ch < nCh; ch++) s += v[ch]![e.idx]! * baseMat[ch]![t]!
      bProj[t] = s
    }
    for (let t = 0; t < nResp; t++) {
      let s = 0
      for (let ch = 0; ch < nCh; ch++) s += v[ch]![e.idx]! * respMat[ch]![t]!
      rProj[t] = s
    }

    let bSq = 0
    for (let t = 0; t < nBase; t++) bSq += bProj[t]! * bProj[t]!
    let rSq = 0
    for (let t = 0; t < nResp; t++) rSq += rProj[t]! * rProj[t]!
    const bRms = Math.sqrt(bSq / nBase)
    const rRms = Math.sqrt(rSq / nResp)
    const snr = bRms > 1e-12 ? rRms / bRms : 0
    if (snr < minSnr) continue
    nSig++

    let maxDist = 0
    for (let i = 0; i < nResp; i++) {
      for (let j = i + 1; j < nResp; j++) {
        const d = Math.abs(rProj[i]! - rProj[j]!)
        if (d > maxDist) maxDist = d
      }
    }
    if (maxDist <= 1e-12) continue
    const epsMin = maxDist * 0.01
    let bestDnt = 0
    for (let g = 0; g < 100; g++) {
      const eps = epsMin + ((maxDist - epsMin) * g) / 99
      let rTrans = 0
      for (let i = 0; i < nResp; i++) {
        const ri = rProj[i]!
        let prev = Math.abs(ri - rProj[0]!) <= eps ? 1 : 0
        for (let j = 1; j < nResp; j++) {
          const cur = Math.abs(ri - rProj[j]!) <= eps ? 1 : 0
          if (cur !== prev) rTrans++
          prev = cur
        }
      }
      let bTrans = 0
      for (let i = 0; i < nBase; i++) {
        const bi = bProj[i]!
        let prev = Math.abs(bi - bProj[0]!) <= eps ? 1 : 0
        for (let j = 1; j < nBase; j++) {
          const cur = Math.abs(bi - bProj[j]!) <= eps ? 1 : 0
          if (cur !== prev) bTrans++
          prev = cur
        }
      }
      const dnt = rTrans / (nResp * nResp) - kSt * (bTrans / (nBase * nBase))
      if (dnt > bestDnt) bestDnt = dnt
    }
    pciSt += nResp * bestDnt
  }

  return {
    pciSt,
    nComp,
    nSig,
    baseRms,
    respRms,
    rmsRatio,
    activeChFrac,
    participationRatio: pr,
  }
}

export interface PairStatSummary {
  readonly nPairs: number
  readonly awakeMean: number
  readonly propofolMean: number
  readonly meanDiff: number
  readonly awakeGtPropofolCount: number
  readonly wilcoxonNNonzero: number
  readonly wilcoxonWPlus: number
  readonly wilcoxonWMinus: number
  readonly wilcoxonPExactGreater: number
  readonly wilcoxonPExactTwoSided: number
  readonly mannWhitneyU: number
  readonly rocAuc: number
}

export function summarizePairStats(
  aw: readonly number[],
  pr: readonly number[],
): PairStatSummary {
  const diffs = aw.map((a, i) => a - pr[i]!)
  const nz = diffs
    .filter((d) => Math.abs(d) > 1e-12)
    .map((d) => ({ abs: Math.abs(d), pos: d > 0 }))
    .sort((a, b) => a.abs - b.abs)
  const n = nz.length
  const ranks = new Float64Array(n)
  let i = 0
  while (i < n) {
    let j = i
    while (j + 1 < n && Math.abs(nz[j + 1]!.abs - nz[i]!.abs) <= 1e-12) j++
    const avgRank = 0.5 * (i + 1 + (j + 1))
    for (let k = i; k <= j; k++) ranks[k] = avgRank
    i = j + 1
  }
  let wPlus = 0
  let wMinus = 0
  for (let k = 0; k < n; k++) {
    if (nz[k]!.pos) wPlus += ranks[k]!
    else wMinus += ranks[k]!
  }
  const totalMasks = 1 << n
  let geCnt = 0
  let leCnt = 0
  for (let mask = 0; mask < totalMasks; mask++) {
    let w = 0
    for (let k = 0; k < n; k++) {
      if (((mask >> k) & 1) === 1) w += ranks[k]!
    }
    if (w + 1e-12 >= wPlus) geCnt++
    if (w <= wPlus + 1e-12) leCnt++
  }
  const pGt = geCnt / totalMasks
  const pLt = leCnt / totalMasks
  const pTwo = Math.min(1, 2 * Math.min(pGt, pLt))

  let u = 0
  for (const a of aw) {
    for (const b of pr) {
      if (a > b + 1e-12) u += 1
      else if (Math.abs(a - b) <= 1e-12) u += 0.5
    }
  }
  const denom = aw.length * pr.length
  const auc = denom > 0 ? u / denom : 0.5
  const awMean = aw.reduce((acc, x) => acc + x, 0) / aw.length
  const prMean = pr.reduce((acc, x) => acc + x, 0) / pr.length
  const gtCount = diffs.filter((d) => d > 0).length

  return {
    nPairs: aw.length,
    awakeMean: awMean,
    propofolMean: prMean,
    meanDiff: awMean - prMean,
    awakeGtPropofolCount: gtCount,
    wilcoxonNNonzero: n,
    wilcoxonWPlus: wPlus,
    wilcoxonWMinus: wMinus,
    wilcoxonPExactGreater: pGt,
    wilcoxonPExactTwoSided: pTwo,
    mannWhitneyU: u,
    rocAuc: auc,
  }
}

interface RawCcepState {
  readonly bipolar_base_uv: readonly (readonly number[])[]
  readonly bipolar_resp_uv: readonly (readonly number[])[]
}

interface RawCcepSite {
  readonly stimulation_site: string
  readonly stimulation_current_ma: number
  readonly awake: RawCcepState
  readonly propofol: RawCcepState
}

interface RawCcepSubject {
  readonly subject_id: string
  readonly sites: readonly RawCcepSite[]
}

interface RawCcepDataset {
  readonly subjects: readonly RawCcepSubject[]
}

export interface SiteCcepSummary {
  readonly stimulationSite: string
  readonly stimulationCurrentMa: number
  readonly awakePciSt16ms: number
  readonly propofolPciSt16ms: number
  readonly awakePciSt32ms: number
  readonly propofolPciSt32ms: number
  readonly awakeNComp: number
  readonly propofolNComp: number
  readonly awakeNSig: number
  readonly propofolNSig: number
  readonly awakeBaseRmsUv: number
  readonly awakeRespRmsUv: number
  readonly propofolBaseRmsUv: number
  readonly propofolRespRmsUv: number
  readonly awakeRmsRatio: number
  readonly propofolRmsRatio: number
  readonly awakeActiveChFrac: number
  readonly propofolActiveChFrac: number
  readonly awakeParticipationRatio: number
  readonly propofolParticipationRatio: number
}

export interface SubjectCcepSummary {
  readonly subjectId: string
  readonly awakeMeanPciSt16ms: number
  readonly propofolMeanPciSt16ms: number
  readonly diff16ms: number
  readonly awakeMeanPciSt32ms: number
  readonly propofolMeanPciSt32ms: number
  readonly diff32ms: number
  readonly sites: readonly SiteCcepSummary[]
}

export interface Part3Ds004370CcepResult {
  readonly datasetId: string
  readonly realHumanCcepIngested: boolean
  readonly datasetSha256: string
  readonly subjectCount: number
  readonly pairedSiteCount: number
  readonly subjectExclusions: number
  readonly subjectPciSt16ms: PairStatSummary
  readonly subjectPciSt32ms: PairStatSummary
  readonly sitePciSt16ms: PairStatSummary
  readonly sitePciSt32ms: PairStatSummary
  readonly subjectActiveChFrac: PairStatSummary
  readonly subjectParticipationRatio: PairStatSummary
  readonly nullBaselineSplitHalf: PairStatSummary
  readonly nullTimeShuffledResponse: PairStatSummary
  readonly timeReversalInvarianceMaxErr: number
  readonly subjects: readonly SubjectCcepSummary[]
}

export function runPart3Ds004370Ccep(
  ccepPath: string,
  invertStateLabels = false,
  useBaselineSplitHalfAsResponse = false,
): Part3Ds004370CcepResult {
  const rawBuf = readFileSync(ccepPath)
  const fileSha256 = createHash('sha256').update(rawBuf).digest('hex')
  const parsed = JSON.parse(rawBuf.toString('utf8')) as RawCcepDataset

  const subjRows: SubjectCcepSummary[] = []
  const subAw16: number[] = []
  const subPr16: number[] = []
  const subAw32: number[] = []
  const subPr32: number[] = []
  const subAwAct: number[] = []
  const subPrAct: number[] = []
  const subAwPr: number[] = []
  const subPrPr: number[] = []
  const siteAw16: number[] = []
  const sitePr16: number[] = []
  const siteAw32: number[] = []
  const sitePr32: number[] = []
  const nullBaseAw: number[] = []
  const nullBasePr: number[] = []
  const nullShufAw: number[] = []
  const nullShufPr: number[] = []
  let maxTimerevErr = 0

  const rngShuf = new SplitMix64(0xccef437020261209n)

  const shuffleResp = (mat: readonly (readonly number[])[]): number[][] =>
    mat.map((row) => {
      const v = row.slice()
      for (let i = v.length - 1; i >= 1; i--) {
        const j = rngShuf.nextUsize(i + 1)
        const tmp = v[i]!
        v[i] = v[j]!
        v[j] = tmp
      }
      return v
    })

  for (const sub of parsed.subjects) {
    let sAw16 = 0
    let sPr16 = 0
    let sAw32 = 0
    let sPr32 = 0
    let sAwAct = 0
    let sPrAct = 0
    let sAwPart = 0
    let sPrPart = 0
    let sNullBAw = 0
    let sNullBPr = 0
    let sNullSAw = 0
    let sNullSPr = 0
    const siteList: SiteCcepSummary[] = []

    for (const site of sub.sites) {
      const awState = invertStateLabels ? site.propofol : site.awake
      const prState = invertStateLabels ? site.awake : site.propofol
      const awBase = useBaselineSplitHalfAsResponse
        ? awState.bipolar_base_uv.map((r) => r.slice(0, 15))
        : awState.bipolar_base_uv
      const awResp = useBaselineSplitHalfAsResponse
        ? awState.bipolar_base_uv.map((r) => r.slice(15, 30))
        : awState.bipolar_resp_uv
      const prBase = useBaselineSplitHalfAsResponse
        ? prState.bipolar_base_uv.map((r) => r.slice(0, 15))
        : prState.bipolar_base_uv
      const prResp = useBaselineSplitHalfAsResponse
        ? prState.bipolar_base_uv.map((r) => r.slice(15, 30))
        : prState.bipolar_resp_uv

      const mAw16 = computePciSt(awBase, awResp, 1.2, 1.1)
      const mPr16 = computePciSt(prBase, prResp, 1.2, 1.1)
      const mAw32 = computePciSt(
        awBase,
        awResp.map((r) => r.slice(2)),
        1.2,
        1.1,
      )
      const mPr32 = computePciSt(
        prBase,
        prResp.map((r) => r.slice(2)),
        1.2,
        1.1,
      )

      const awRev = awResp.map((r) => r.slice().reverse())
      const mAwRev = computePciSt(awBase, awRev, 1.2, 1.1)
      const trevErr = Math.abs(mAw16.pciSt - mAwRev.pciSt)
      if (trevErr > maxTimerevErr) maxTimerevErr = trevErr

      const awB1 = awState.bipolar_base_uv.map((r) => r.slice(0, 15))
      const awB2 = awState.bipolar_base_uv.map((r) => r.slice(15, 30))
      const prB1 = prState.bipolar_base_uv.map((r) => r.slice(0, 15))
      const prB2 = prState.bipolar_base_uv.map((r) => r.slice(15, 30))
      sNullBAw += computePciSt(awB1, awB2, 1.2, 1.1).pciSt
      sNullBPr += computePciSt(prB1, prB2, 1.2, 1.1).pciSt

      const awShuf = shuffleResp(awResp)
      const prShuf = shuffleResp(prResp)
      sNullSAw += computePciSt(awBase, awShuf, 1.2, 1.1).pciSt
      sNullSPr += computePciSt(prBase, prShuf, 1.2, 1.1).pciSt

      sAw16 += mAw16.pciSt
      sPr16 += mPr16.pciSt
      sAw32 += mAw32.pciSt
      sPr32 += mPr32.pciSt
      sAwAct += mAw16.activeChFrac
      sPrAct += mPr16.activeChFrac
      sAwPart += mAw16.participationRatio
      sPrPart += mPr16.participationRatio

      siteAw16.push(mAw16.pciSt)
      sitePr16.push(mPr16.pciSt)
      siteAw32.push(mAw32.pciSt)
      sitePr32.push(mPr32.pciSt)

      siteList.push({
        stimulationSite: site.stimulation_site,
        stimulationCurrentMa: site.stimulation_current_ma,
        awakePciSt16ms: mAw16.pciSt,
        propofolPciSt16ms: mPr16.pciSt,
        awakePciSt32ms: mAw32.pciSt,
        propofolPciSt32ms: mPr32.pciSt,
        awakeNComp: mAw16.nComp,
        propofolNComp: mPr16.nComp,
        awakeNSig: mAw16.nSig,
        propofolNSig: mPr16.nSig,
        awakeBaseRmsUv: mAw16.baseRms,
        awakeRespRmsUv: mAw16.respRms,
        propofolBaseRmsUv: mPr16.baseRms,
        propofolRespRmsUv: mPr16.respRms,
        awakeRmsRatio: mAw16.rmsRatio,
        propofolRmsRatio: mPr16.rmsRatio,
        awakeActiveChFrac: mAw16.activeChFrac,
        propofolActiveChFrac: mPr16.activeChFrac,
        awakeParticipationRatio: mAw16.participationRatio,
        propofolParticipationRatio: mPr16.participationRatio,
      })
    }

    const ns = sub.sites.length
    const maw16 = sAw16 / ns
    const mpr16 = sPr16 / ns
    const maw32 = sAw32 / ns
    const mpr32 = sPr32 / ns
    subAw16.push(maw16)
    subPr16.push(mpr16)
    subAw32.push(maw32)
    subPr32.push(mpr32)
    subAwAct.push(sAwAct / ns)
    subPrAct.push(sPrAct / ns)
    subAwPr.push(sAwPart / ns)
    subPrPr.push(sPrPart / ns)
    nullBaseAw.push(sNullBAw / ns)
    nullBasePr.push(sNullBPr / ns)
    nullShufAw.push(sNullSAw / ns)
    nullShufPr.push(sNullSPr / ns)

    subjRows.push({
      subjectId: sub.subject_id,
      awakeMeanPciSt16ms: maw16,
      propofolMeanPciSt16ms: mpr16,
      diff16ms: maw16 - mpr16,
      awakeMeanPciSt32ms: maw32,
      propofolMeanPciSt32ms: mpr32,
      diff32ms: maw32 - mpr32,
      sites: siteList,
    })
  }

  return {
    datasetId: 'ds004370',
    realHumanCcepIngested: true,
    datasetSha256: fileSha256,
    subjectCount: parsed.subjects.length,
    pairedSiteCount: siteAw16.length,
    subjectExclusions: 0,
    subjectPciSt16ms: summarizePairStats(subAw16, subPr16),
    subjectPciSt32ms: summarizePairStats(subAw32, subPr32),
    sitePciSt16ms: summarizePairStats(siteAw16, sitePr16),
    sitePciSt32ms: summarizePairStats(siteAw32, sitePr32),
    subjectActiveChFrac: summarizePairStats(subAwAct, subPrAct),
    subjectParticipationRatio: summarizePairStats(subAwPr, subPrPr),
    nullBaselineSplitHalf: summarizePairStats(nullBaseAw, nullBasePr),
    nullTimeShuffledResponse: summarizePairStats(nullShufAw, nullShufPr),
    timeReversalInvarianceMaxErr: maxTimerevErr,
    subjects: subjRows,
  }
}

export interface Dynamical4DSelfLorentzCcepAudit {
  readonly schema: string
  readonly mode: 'full' | 'smoke'
  readonly part1MultidimBag: Part1MultidimBagResult
  readonly part1FourDHuskBulk: Part1FourDHuskBulkResult
  readonly part2SpontaneousA4Lorentz: Part2SpontaneousA4Result
  readonly part3Ds004370Ccep: Part3Ds004370CcepResult
}

export function runDynamical4DSelfLorentzCcepTS(
  ccepPath: string,
  smoke: boolean,
): Dynamical4DSelfLorentzCcepAudit {
  return {
    schema: 'vibe-dynamical-4d-self-spontaneous-lorentz-ccep-v1',
    mode: smoke ? 'smoke' : 'full',
    part1MultidimBag: runPart1MultidimBag(smoke),
    part1FourDHuskBulk: runPart1FourDHuskBulk(smoke, 1.0),
    part2SpontaneousA4Lorentz: runPart2SpontaneousA4Lorentz(smoke, false, 1, 0.0),
    part3Ds004370Ccep: runPart3Ds004370Ccep(ccepPath, false, false),
  }
}
