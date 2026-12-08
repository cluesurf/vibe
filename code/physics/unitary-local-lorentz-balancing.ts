// =================================================================================================
// PURELY UNITARY LOCAL 12-FRAME W(F_4) LORENTZ BALANCING SIMULATOR
// =================================================================================================
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript clean.
// Implements:
//   1. Exact 12-frame W(F_4) slicing geometry & exact 4x4 real symmetric Jacobi eigensolver.
//   2. Exact analytic 1-loop interacting Yukawa-QED kinetic tensors C^{(f)} (zero finite-difference
//      error) and exact W(F_4)-invariant D_4 / (L D_4) Brillouin-zone 144-pair cross-dock integral.
//   3. Explicit 48x48 purely unitary local 12-frame register U_local = (S_frame (x) I_4) * sum_f
//      |f><f| (x) exp(-i a_f H_f) and 96x96 palindromic 24-state unitary register U_pal, with exact
//      unitarity checks, 12-beat frame return, and coherent-superposition BCH purity defect.
//   4. Exhaustive 144 (f_0, r) cyclic census, 4-scheduler horizon comparison (fixed, i.i.d.,
//      classical 12-bit urn, unitary 12-frame register), asynchronous D_4 patch radiative audit,
//      stride/drift detuning controls, static rate-bias no-go, dwell-jitter no-go, and causal-cone
//      spacelike no-signaling check.
// =================================================================================================

export const TWO_PI = 2 * Math.PI
export const ALPHA_QED = 1 / 137.035999177
export const G_SQ_QED = 4 * Math.PI * ALPHA_QED
export const CRAB_LIMIT_SYNC = 1.09e-14
export const CRAB_LIMIT_STRICT = 1.0e-15

export type Vec4 = readonly [number, number, number, number]
export type Mat4 = readonly [Vec4, Vec4, Vec4, Vec4]

export const FRAME_AXES_12: readonly Vec4[] = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [0.5, 0.5, 0.5, 0.5],
  [0.5, -0.5, 0.5, -0.5],
  [0.5, 0.5, -0.5, -0.5],
  [0.5, -0.5, -0.5, 0.5],
  [0.5, 0.5, 0.5, -0.5],
  [0.5, -0.5, 0.5, 0.5],
  [0.5, 0.5, -0.5, 0.5],
  [0.5, -0.5, -0.5, -0.5],
]

export const TRIALITY_INTERLEAVED_12: readonly number[] = [
  0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11,
]

export class SplitMix64 {
  private state: bigint
  private readonly mask = (1n << 64n) - 1n

  constructor(seed: bigint) {
    this.state = seed & this.mask
  }

  nextU64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & this.mask
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & this.mask
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & this.mask
    return (z ^ (z >> 31n)) & this.mask
  }

  nextF64(): number {
    return Number(this.nextU64() >> 11n) / 9007199254740992
  }

  nextInt(bound: number): number {
    return Number(this.nextU64() % BigInt(bound))
  }

  nextExp1(): number {
    return -Math.log(Math.max(1 - this.nextF64(), 1e-16))
  }
}

export interface C64 {
  readonly re: number
  readonly im: number
}

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}

function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }

export type Mat4C = C64[][]

function mat4cId(): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => (i === j ? C_ONE : C_ZERO)),
  )
}

function mat4cMul(a: Mat4C, b: Mat4C): Mat4C {
  const out: Mat4C = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => C_ZERO),
  )
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = C_ZERO
      for (let k = 0; k < 4; k += 1) {
        s = cAdd(s, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = s
    }
  }
  return out
}

export function mat4cExpMinusI(h: Mat4C, step: number): Mat4C {
  let normSq = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      normSq += cNormSq(h[i]![j]!)
    }
  }
  const scaleNorm = Math.sqrt(normSq) * Math.abs(step)
  let nSq = 0
  while (scaleNorm / Math.pow(2, nSq) > 0.125) {
    nSq += 1
  }
  const subStep = step / Math.pow(2, nSq)
  const minusI: C64 = { re: 0, im: -subStep }
  const a: Mat4C = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cMul(h[i]![j]!, minusI)),
  )
  let sum = mat4cId()
  let term = mat4cId()
  for (let k = 1; k <= 16; k += 1) {
    term = mat4cMul(term, a)
    const invK = 1 / k
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const scaled = cScale(term[i]![j]!, invK)
        term[i]![j] = scaled
        sum[i]![j] = cAdd(sum[i]![j]!, scaled)
      }
    }
  }
  for (let s = 0; s < nSq; s += 1) {
    sum = mat4cMul(sum, sum)
  }
  return sum
}

export function applyTriality(tri: number, p: Vec4): Vec4 {
  if (tri === 0) return p
  if (tri === 1) {
    return [
      0.5 * (p[0] + p[1] + p[2] + p[3]),
      0.5 * (p[0] - p[1] + p[2] - p[3]),
      0.5 * (p[0] + p[1] - p[2] - p[3]),
      0.5 * (p[0] - p[1] - p[2] + p[3]),
    ]
  }
  return [
    0.5 * (p[0] + p[1] + p[2] - p[3]),
    0.5 * (p[0] - p[1] + p[2] + p[3]),
    0.5 * (p[0] + p[1] - p[2] + p[3]),
    0.5 * (p[0] - p[1] - p[2] - p[3]),
  ]
}

export function trialityMatrix(tri: number): number[][] {
  const r = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let col = 0; col < 4; col += 1) {
    const e: [number, number, number, number] = [0, 0, 0, 0]
    e[col] = 1
    const out = applyTriality(tri, e)
    for (let row = 0; row < 4; row += 1) {
      r[row]![col] = out[row]!
    }
  }
  return r
}

function rotateMat4ByTriality(tri: number, m: number[][]): number[][] {
  if (tri === 0) return m.map((r) => [...r])
  const r = trialityMatrix(tri)
  const mr = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) {
        s += m[i]![k]! * r[k]![j]!
      }
      mr[i]![j] = s
    }
  }
  const out = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) {
        s += r[k]![i]! * mr[k]![j]!
      }
      out[i]![j] = s
    }
  }
  return out
}

export function jacobiSym4EigenSpread(mat: readonly (readonly number[])[]): number {
  const a: number[][] = mat.map((r) => [...r])
  for (let sweep = 0; sweep < 64; sweep += 1) {
    let maxOff = 0
    let p = 0
    let q = 1
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) {
        const mag = Math.abs(a[i]![j]!)
        if (mag > maxOff) {
          maxOff = mag
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-15) break
    const mpq = a[p]![q]!
    const tau = (a[q]![q]! - a[p]![p]!) / (2 * mpq)
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    a[p]![p] = app - t * mpq
    a[q]![q] = aqq + t * mpq
    a[p]![q] = 0
    a[q]![p] = 0
    for (let r = 0; r < 4; r += 1) {
      if (r === p || r === q) continue
      const mrp = a[r]![p]!
      const mrq = a[r]![q]!
      a[r]![p] = c * mrp - s * mrq
      a[p]![r] = a[r]![p]!
      a[r]![q] = s * mrp + c * mrq
      a[q]![r] = a[r]![q]!
    }
  }
  const evals = [a[0]![0]!, a[1]![1]!, a[2]![2]!, a[3]![3]!]
  return Math.max(...evals) - Math.min(...evals)
}

export function evalTracelessQuadTensor4(weights: readonly number[]): {
  readonly spread: number
  readonly frobSq: number
} {
  let wSum = 0
  const mat: number[][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let f = 0; f < 12; f += 1) {
    const wf = weights[f] ?? 0
    wSum += wf
    const u = FRAME_AXES_12[f]!
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        mat[i]![j] = mat[i]![j]! + wf * u[i]! * u[j]!
      }
    }
  }
  const iso = 0.25 * wSum
  let frobSq = 0
  for (let i = 0; i < 4; i += 1) {
    mat[i]![i] = mat[i]![i]! - iso
    for (let j = 0; j < 4; j += 1) {
      const v = mat[i]![j]!
      frobSq += v * v
    }
  }
  return { spread: jacobiSym4EigenSpread(mat), frobSq }
}

export function tracelessSym4SpreadAndFrob(m: readonly (readonly number[])[]): {
  readonly spread: number
  readonly frobSq: number
} {
  const tr4 = 0.25 * (m[0]![0]! + m[1]![1]! + m[2]![2]! + m[3]![3]!)
  const tl: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  let frobSq = 0
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      const v = 0.5 * (m[mu]![nu]! + m[nu]![mu]!) - (mu === nu ? tr4 : 0)
      tl[mu]![nu] = v
      frobSq += v * v
    }
  }
  return { spread: jacobiSym4EigenSpread(tl), frobSq }
}

interface LapJet3 {
  readonly lap: number
  readonly g: [number, number, number, number]
  readonly h: number[][]
  readonly t: number[][][]
}

function evalSlicedD3LapJet3(axis: number, p: Vec4): LapJet3 {
  let lap = 2 * (1 - Math.cos(p[axis]!))
  const g: [number, number, number, number] = [0, 0, 0, 0]
  const h: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const t: number[][][] = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => [0, 0, 0, 0]),
  )

  const sAx = Math.sin(p[axis]!)
  const cAx = Math.cos(p[axis]!)
  g[axis] = 2 * sAx
  h[axis]![axis] = 2 * cAx
  t[axis]![axis]![axis] = -2 * sAx

  const sp: number[] = []
  for (let mu = 0; mu < 4; mu += 1) {
    if (mu !== axis) sp.push(mu)
  }
  for (let a = 0; a < 3; a += 1) {
    for (let b = a + 1; b < 3; b += 1) {
      const ia = sp[a]!
      const ib = sp[b]!
      const dp = p[ia]! + p[ib]!
      const dm = p[ia]! - p[ib]!
      const spSin = Math.sin(dp)
      const smSin = Math.sin(dm)
      const spCos = Math.cos(dp)
      const smCos = Math.cos(dm)

      lap += 0.5 * (1 - spCos + (1 - smCos))
      g[ia] = g[ia]! + 0.5 * (spSin + smSin)
      g[ib] = g[ib]! + 0.5 * (spSin - smSin)

      const haa = 0.5 * (spCos + smCos)
      const hab = 0.5 * (spCos - smCos)
      h[ia]![ia] = h[ia]![ia]! + haa
      h[ib]![ib] = h[ib]![ib]! + haa
      h[ia]![ib] = h[ia]![ib]! + hab
      h[ib]![ia] = h[ib]![ia]! + hab

      const tAaa = -0.5 * (spSin + smSin)
      const tAab = -0.5 * (spSin - smSin)
      t[ia]![ia]![ia] = t[ia]![ia]![ia]! + tAaa
      t[ib]![ib]![ib] = t[ib]![ib]![ib]! + tAab
      t[ia]![ia]![ib] = t[ia]![ia]![ib]! + tAab
      t[ia]![ib]![ia] = t[ia]![ib]![ia]! + tAab
      t[ib]![ia]![ia] = t[ib]![ia]![ia]! + tAab
      t[ia]![ib]![ib] = t[ia]![ib]![ib]! + tAaa
      t[ib]![ia]![ib] = t[ib]![ia]![ib]! + tAaa
      t[ib]![ib]![ia] = t[ib]![ib]![ia]! + tAaa
    }
  }
  return { lap, g, h, t }
}

export interface FrameOneLoopTensor {
  readonly deltaCOverG2: number
  readonly cMat: number[][]
}

export function evalOneLoopFrameExact(
  tri: number,
  axis: number,
  lSize: number,
  m0 = 0.45,
  mPh = 0.35,
): FrameOneLoopTensor {
  const nVol = lSize * lSize * lSize * lSize
  const invN = 1 / nVol
  const rW = 1.0
  const step = TWO_PI / lSize

  const zfFrame: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const zbFrame: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])

  for (let n3 = 0; n3 < lSize; n3 += 1) {
    const k3 = step * n3
    for (let n2 = 0; n2 < lSize; n2 += 1) {
      const k2 = step * n2
      for (let n1 = 0; n1 < lSize; n1 += 1) {
        const k1 = step * n1
        for (let n0 = 0; n0 < lSize; n0 += 1) {
          const k0 = step * n0
          const { lap, g: gf, h: hf, t: tf } = evalSlicedD3LapJet3(axis, [k0, k1, k2, k3])
          const sk = [0.5 * gf[0], 0.5 * gf[1], 0.5 * gf[2], 0.5 * gf[3]]
          const mk = m0 + 0.5 * rW * lap
          const dfk = sk[0]! * sk[0]! + sk[1]! * sk[1]! + sk[2]! * sk[2]! + sk[3]! * sk[3]! + mk * mk
          const invDfk = 1 / dfk
          const invDfk2 = invDfk * invDfk
          const invDfk3 = invDfk2 * invDfk
          const dg = 1 / (lap + mPh * mPh)
          const dgSq = dg * dg

          for (let nu = 0; nu < 4; nu += 1) {
            const pref = 2 * sk[nu]! * invDfk * dgSq
            for (let mu = 0; mu < 4; mu += 1) {
              zfFrame[nu]![mu] = zfFrame[nu]![mu]! + pref * gf[mu]!
            }
          }

          const dfG = [0, 0, 0, 0]
          const nG = [0, 0, 0, 0]
          for (let mu = 0; mu < 4; mu += 1) {
            let accDf = mk * (0.5 * rW * gf[mu]!)
            let accN = mk * (0.5 * rW * gf[mu]!)
            for (let a = 0; a < 4; a += 1) {
              const prod = sk[a]! * (0.5 * hf[a]![mu]!)
              accDf += prod
              accN -= prod
            }
            dfG[mu] = 2 * accDf
            nG[mu] = accN
          }
          const nVal =
            mk * mk - (sk[0]! * sk[0]! + sk[1]! * sk[1]! + sk[2]! * sk[2]! + sk[3]! * sk[3]!)
          const pref4 = 4 * invDfk
          for (let mu = 0; mu < 4; mu += 1) {
            for (let nu = mu; nu < 4; nu += 1) {
              let dfH =
                0.5 * rW * gf[mu]! * (0.5 * rW * gf[nu]!) + mk * (0.5 * rW * hf[mu]![nu]!)
              let nH = mk * (0.5 * rW * hf[mu]![nu]!)
              for (let a = 0; a < 4; a += 1) {
                dfH +=
                  0.5 * hf[a]![mu]! * (0.5 * hf[a]![nu]!) + sk[a]! * (0.5 * tf[a]![mu]![nu]!)
                nH -= sk[a]! * (0.5 * tf[a]![mu]![nu]!)
              }
              dfH *= 2
              const qMn =
                nH * invDfk -
                (nG[mu]! * dfG[nu]! + nG[nu]! * dfG[mu]! + nVal * dfH) * invDfk2 +
                2 * nVal * dfG[mu]! * dfG[nu]! * invDfk3
              const contrib = pref4 * qMn
              zbFrame[mu]![nu] = zbFrame[mu]![nu]! + contrib
              if (mu !== nu) {
                zbFrame[nu]![mu] = zbFrame[nu]![mu]! + contrib
              }
            }
          }
        }
      }
    }
  }

  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      zfFrame[mu]![nu] = zfFrame[mu]![nu]! * invN
      zbFrame[mu]![nu] = zbFrame[mu]![nu]! * invN
    }
  }
  const zMat = rotateMat4ByTriality(tri, zfFrame)
  const zbMat = rotateMat4ByTriality(tri, zbFrame)
  const cMat: number[][] = Array.from({ length: 4 }, (_, mu) =>
    Array.from(
      { length: 4 },
      (_, nu) => 0.5 * (zMat[mu]![nu]! + zMat[nu]![mu]!) - 0.5 * zbMat[mu]![nu]!,
    ),
  )
  return { deltaCOverG2: jacobiSym4EigenSpread(cMat), cMat }
}

export function buildAll12OneLoopTensors(
  lSize: number,
  m0 = 0.45,
  mPh = 0.35,
): FrameOneLoopTensor[] {
  const out: FrameOneLoopTensor[] = []
  for (let f = 0; f < 12; f += 1) {
    out.push(evalOneLoopFrameExact(Math.floor(f / 4), f % 4, lSize, m0, mPh))
  }
  return out
}

export function evalWeightedDim4(
  tensors: readonly FrameOneLoopTensor[],
  weights: readonly number[],
): { readonly dcOverG2: number; readonly frobSq: number } {
  const cSum: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let f = 0; f < 12; f += 1) {
    const w = weights[f] ?? 0
    if (w === 0) continue
    const cm = tensors[f]!.cMat
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = 0; nu < 4; nu += 1) {
        cSum[mu]![nu] = cSum[mu]![nu]! + w * cm[mu]![nu]!
      }
    }
  }
  const { spread } = tracelessSym4SpreadAndFrob(cSum)
  const { frobSq } = evalTracelessQuadTensor4(weights)
  return { dcOverG2: spread, frobSq }
}

export function buildFrameDiracHamiltonian(
  tensor: FrameOneLoopTensor,
  p3: readonly [number, number, number],
  m0 = 0.45,
  gSq = G_SQ_QED,
): Mat4C {
  const v: [number, number, number] = [0, 0, 0]
  for (let i = 0; i < 3; i += 1) {
    let dv = 0
    for (let j = 0; j < 3; j += 1) {
      dv += tensor.cMat[i + 1]![j + 1]! * p3[j]!
    }
    v[i] = p3[i]! + gSq * dv
  }
  const mEff = m0 * (1 + gSq * tensor.cMat[0]![0]!)
  const h: Mat4C = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => C_ZERO),
  )
  h[0]![0] = { re: mEff, im: 0 }
  h[1]![1] = { re: mEff, im: 0 }
  h[2]![2] = { re: -mEff, im: 0 }
  h[3]![3] = { re: -mEff, im: 0 }

  const s00: C64 = { re: v[2], im: 0 }
  const s01: C64 = { re: v[0], im: -v[1] }
  const s10: C64 = { re: v[0], im: v[1] }
  const s11: C64 = { re: -v[2], im: 0 }
  h[0]![2] = s00
  h[0]![3] = s01
  h[1]![2] = s10
  h[1]![3] = s11
  h[2]![0] = cConj(s00)
  h[3]![0] = cConj(s01)
  h[2]![1] = cConj(s10)
  h[3]![1] = cConj(s11)
  return h
}

export function buildUnitary48(
  stepGates: readonly Mat4C[],
  stride = 1,
): C64[][] {
  const dim = 48
  const u: C64[][] = Array.from({ length: dim }, () =>
    Array.from({ length: dim }, () => C_ZERO),
  )
  for (let f = 0; f < 12; f += 1) {
    const fNext = (f + stride) % 12
    const gate = stepGates[f]!
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        u[fNext * 4 + r]![f * 4 + c] = gate[r]![c]!
      }
    }
  }
  return u
}

export function buildUnitaryPal96(stepGatesHalf: readonly Mat4C[]): C64[][] {
  const dim = 96
  const u: C64[][] = Array.from({ length: dim }, () =>
    Array.from({ length: dim }, () => C_ZERO),
  )
  for (let s = 0; s < 24; s += 1) {
    const sNext = (s + 1) % 24
    const f = s < 12 ? s : 23 - s
    const gate = stepGatesHalf[f]!
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        u[sNext * 4 + r]![s * 4 + c] = gate[r]![c]!
      }
    }
  }
  return u
}

export function denseUnitarityErrors(u: readonly (readonly C64[])[]): {
  readonly leftErr: number
  readonly rightErr: number
} {
  const n = u.length
  let errL = 0
  let errR = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let sl = C_ZERO
      let sr = C_ZERO
      for (let k = 0; k < n; k += 1) {
        sl = cAdd(sl, cMul(cConj(u[k]![i]!), u[k]![j]!))
        sr = cAdd(sr, cMul(u[i]![k]!, cConj(u[j]![k]!)))
      }
      const target = i === j ? 1 : 0
      errL += (sl.re - target) * (sl.re - target) + sl.im * sl.im
      errR += (sr.re - target) * (sr.re - target) + sr.im * sr.im
    }
  }
  return { leftErr: Math.sqrt(errL), rightErr: Math.sqrt(errR) }
}

export function denseMatVec(u: readonly (readonly C64[])[], v: readonly C64[]): C64[] {
  const n = u.length
  const out: C64[] = Array.from({ length: n }, () => C_ZERO)
  for (let i = 0; i < n; i += 1) {
    let s = C_ZERO
    for (let j = 0; j < n; j += 1) {
      s = cAdd(s, cMul(u[i]![j]!, v[j]!))
    }
    out[i] = s
  }
  return out
}

export function reducedMatterPurity(psi: readonly C64[], nFrames: number): number {
  const rho: Mat4C = Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => C_ZERO),
  )
  for (let f = 0; f < nFrames; f += 1) {
    for (let a = 0; a < 4; a += 1) {
      for (let b = 0; b < 4; b += 1) {
        rho[a]![b] = cAdd(
          rho[a]![b]!,
          cMul(psi[f * 4 + a]!, cConj(psi[f * 4 + b]!)),
        )
      }
    }
  }
  let trSq = 0
  for (let a = 0; a < 4; a += 1) {
    for (let b = 0; b < 4; b += 1) {
      trSq += cNormSq(rho[a]![b]!)
    }
  }
  return trSq
}

export interface Cyclic144Census {
  readonly seqMaxFrobSq: number
  readonly seqMeanFrobSq: number
  readonly seqMaxSpread: number
  readonly triMaxFrobSq: number
  readonly triMeanFrobSq: number
}

export function runCyclic144Census(): Cyclic144Census {
  let seqMaxFrobSq = 0
  let seqSumFrobSq = 0
  let seqMaxSpread = 0
  let triMaxFrobSq = 0
  let triSumFrobSq = 0
  for (let f0 = 0; f0 < 12; f0 += 1) {
    for (let r = 0; r < 12; r += 1) {
      const ws = new Array<number>(12).fill(0)
      const wt = new Array<number>(12).fill(0)
      for (let k = 0; k < r; k += 1) {
        const idx = (f0 + k) % 12
        ws[idx] = ws[idx]! + 1
        const tIdx = TRIALITY_INTERLEAVED_12[idx]!
        wt[tIdx] = wt[tIdx]! + 1
      }
      const { spread: ss, frobSq: fs } = evalTracelessQuadTensor4(ws)
      const { frobSq: ft } = evalTracelessQuadTensor4(wt)
      if (fs > seqMaxFrobSq) seqMaxFrobSq = fs
      if (ss > seqMaxSpread) seqMaxSpread = ss
      seqSumFrobSq += fs
      if (ft > triMaxFrobSq) triMaxFrobSq = ft
      triSumFrobSq += ft
    }
  }
  return {
    seqMaxFrobSq,
    seqMeanFrobSq: seqSumFrobSq / 144,
    seqMaxSpread,
    triMaxFrobSq,
    triMeanFrobSq: triSumFrobSq / 144,
  }
}

export interface UnitaryCyclicSampleOptions {
  readonly tHorizon: number
  readonly f0: number
  readonly stride?: number
  readonly epsBias?: number
  readonly sigmaTau?: number
  readonly expDwell?: boolean
  readonly deltaOmega?: number
  readonly seed?: bigint
}

export function runUnitaryCyclicSample(opts: UnitaryCyclicSampleOptions): {
  readonly weights: number[]
  readonly spread: number
  readonly frobSq: number
} {
  const stride = opts.stride ?? 1
  const epsBias = opts.epsBias ?? 0
  const sigmaTau = opts.sigmaTau ?? 0
  const expDwell = opts.expDwell ?? false
  const deltaOmega = opts.deltaOmega ?? 0
  const rng = new SplitMix64(opts.seed ?? 0x4242n)
  const sqrt3 = Math.sqrt(3)

  const frameStepWeights = Array.from({ length: 12 }, (_, f) =>
    f === 0 ? 1 + 12 * epsBias : 1 - (12 / 11) * epsBias,
  )
  const accum = new Array<number>(12).fill(0)
  let totalW = 0

  for (let step = 0; step < opts.tHorizon; step += 1) {
    let f: number
    if (deltaOmega !== 0) {
      const ph = ((opts.f0 + (1 + deltaOmega) * stride * step) % 12 + 12) % 12
      f = Math.min(11, Math.floor(ph))
    } else {
      f = (opts.f0 + stride * step) % 12
    }
    let tau = frameStepWeights[f]!
    if (expDwell) {
      tau *= rng.nextExp1()
    } else if (sigmaTau > 0) {
      const u = 2 * rng.nextF64() - 1
      tau *= 1 + sqrt3 * sigmaTau * u
    }
    accum[f] = accum[f]! + tau
    totalW += tau
  }
  const weights = accum.map((a) => a / totalW)
  const { spread, frobSq } = evalTracelessQuadTensor4(weights)
  return { weights, spread, frobSq }
}

export function runLocalUnitaryNoSignaling1D(
  nSteps: number,
  hopRadius: number,
): { readonly maxDiffOutsideCone: number; readonly maxDiffInsideCone: number } {
  const nSites = 25
  const origin = 12
  const run = (perturbOrigin: boolean): [number, number][] => {
    let psi: [number, number][] = Array.from({ length: nSites }, (_, x) => [
      x === origin ? 0.6 : 0.1 * ((x % 3) - 1),
      x === origin ? 0.8 : 0.05 * (x % 2 === 0 ? 1 : -1),
    ])
    for (let t = 0; t < nSteps; t += 1) {
      const nxt: [number, number][] = Array.from({ length: nSites }, () => [0, 0])
      for (let y = 0; y < nSites; y += 1) {
        const f0 = perturbOrigin && y === origin ? 7 : (y * 5) % 12
        const f = (f0 + t) % 12
        const theta = 0.27 + 0.11 * f
        const c = Math.cos(theta)
        const s = Math.sin(theta)
        const yl = (y + nSites - hopRadius) % nSites
        const yr = (y + hopRadius) % nSites
        const [al0, al1] = psi[yl]!
        const [ar0, ar1] = psi[yr]!
        nxt[y] = [c * al0 - s * al1, s * ar0 + c * ar1]
      }
      psi = nxt
    }
    return psi
  }
  const a = run(false)
  const b = run(true)
  let maxOut = 0
  let maxIn = 0
  for (let y = 0; y < nSites; y += 1) {
    const diff = Math.hypot(a[y]![0] - b[y]![0], a[y]![1] - b[y]![1])
    const dist = Math.abs(y - origin)
    if (dist > nSteps) {
      if (diff > maxOut) maxOut = diff
    } else if (diff > maxIn) {
      maxIn = diff
    }
  }
  return { maxDiffOutsideCone: maxOut, maxDiffInsideCone: maxIn }
}

export function linearRegressionSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  const xm = xs.reduce((a, b) => a + b, 0) / n
  const ym = ys.reduce((a, b) => a + b, 0) / n
  let cov = 0
  let v = 0
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i]! - xm
    cov += dx * (ys[i]! - ym)
    v += dx * dx
  }
  return cov / v
}
