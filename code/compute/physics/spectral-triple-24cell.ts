// =================================================================================================
// 24-CELL CONNES-CHAMSEDDINE FINITE SPECTRAL TRIPLE (ZERO-FREE-PARAMETER SM CONFRONTATION)
// =================================================================================================
//
// Strictly deterministic, zero external dependencies, zero random numbers.
// Independent TypeScript mirror of code/compute/physics/spectral-triple-24cell-rust/src/main.rs:
//   1. Exact 96x96 complex matrix construction of H_F = C^3 (x) (C^16_P (+) C^16_Pbar),
//      KO-dimension 6 real structure J_F (eps=+1, eps'=+1, eps''=-1), chirality grading gamma_F,
//      Pati-Salam algebra A_PS = H_R (+) H_L (+) M_4(C), Standard Model maximal order-one subalgebra
//      A_SM = C (+) H (+) M_3(C), and bare 24-cell Q_4 adjacency Dirac operator D_24_bare.
//   2. Exact 24-cell / 2T = SL(2, 3) unit Hurwitz quaternion geometry, 96 edges, exact power traces
//      Tr(A^k), symmetric Jacobi spectrum, Q_8 coset quotient M_2T = 4(J_3 - I_3), and Z[zeta_9] twist.
//   3. Exact Seeley-DeWitt traces a, b, c, d, e (verified against Tr(D_F^2) = 4a + 2c and
//      Tr(D_F^4) = 4b + 2d + 8e) and 96x96 gauge traces proving sin^2(theta_W) = 3/8 and anomaly freedom.
//   4. Full 2-loop Standard Model RGEs + coupled Chamseddine-Connes sigma Majorana singlet RGEs
//      confronting zero-fit bare 24-cell and CCM predictions against PDG 2026 with full candor.

export const DIM = 96
export const HALF = 48

export const M_Z_GEV = 91.1876
export const M_T_POLE_GEV = 172.6
export const V_EW_GEV = 246.22
export const ALPHA_EM_INV_MZ_PDG = 127.951
export const SIN2_THETA_W_MZ_PDG = 0.23122
export const ALPHA_S_MZ_PDG = 0.118
export const M_H_PDG_GEV = 125.2
export const Y_T_MT_PDG = 0.935
export const LAMBDA_H_MT_PDG = 0.12928

export const RATIO_TAU_E_PDG = 3477.228
export const RATIO_MU_E_PDG = 206.768
export const RATIO_TOP_UP_MZ_PDG = 135_000.0
export const RATIO_BOT_DOWN_MZ_PDG = 1050.0

export interface C64 {
  readonly re: number
  readonly im: number
}

export const C0: C64 = { re: 0, im: 0 }
export const C1: C64 = { re: 1, im: 0 }
export const CI: C64 = { re: 0, im: 1 }

export function c64(re: number, im = 0): C64 {
  return { re, im }
}

export function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

export function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

export function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

export interface SparseEntry {
  readonly r: number
  readonly c: number
  readonly re: number
  readonly im: number
}

export class Mat96 {
  readonly re: Float64Array
  readonly im: Float64Array

  constructor() {
    this.re = new Float64Array(DIM * DIM)
    this.im = new Float64Array(DIM * DIM)
  }

  static identity(): Mat96 {
    const m = new Mat96()
    for (let i = 0; i < DIM; i++) {
      m.re[i * DIM + i] = 1
    }
    return m
  }

  getRe(r: number, c: number): number {
    return this.re[r * DIM + c] ?? 0
  }

  getIm(r: number, c: number): number {
    return this.im[r * DIM + c] ?? 0
  }

  set(r: number, c: number, v: C64): void {
    const idx = r * DIM + c
    this.re[idx] = v.re
    this.im[idx] = v.im
  }

  addAt(r: number, c: number, vRe: number, vIm: number): void {
    const idx = r * DIM + c
    this.re[idx] = (this.re[idx] ?? 0) + vRe
    this.im[idx] = (this.im[idx] ?? 0) + vIm
  }

  dagger(): Mat96 {
    const out = new Mat96()
    for (let r = 0; r < DIM; r++) {
      for (let c = 0; c < DIM; c++) {
        out.re[c * DIM + r] = this.re[r * DIM + c] ?? 0
        out.im[c * DIM + r] = -(this.im[r * DIM + c] ?? 0)
      }
    }
    return out
  }

  sub(o: Mat96): Mat96 {
    const out = new Mat96()
    for (let i = 0; i < DIM * DIM; i++) {
      out.re[i] = (this.re[i] ?? 0) - (o.re[i] ?? 0)
      out.im[i] = (this.im[i] ?? 0) - (o.im[i] ?? 0)
    }
    return out
  }

  add(o: Mat96): Mat96 {
    const out = new Mat96()
    for (let i = 0; i < DIM * DIM; i++) {
      out.re[i] = (this.re[i] ?? 0) + (o.re[i] ?? 0)
      out.im[i] = (this.im[i] ?? 0) + (o.im[i] ?? 0)
    }
    return out
  }

  mul(o: Mat96): Mat96 {
    const out = new Mat96()
    for (let r = 0; r < DIM; r++) {
      const rOff = r * DIM
      for (let k = 0; k < DIM; k++) {
        const ar = this.re[rOff + k] ?? 0
        const ai = this.im[rOff + k] ?? 0
        if (ar === 0 && ai === 0) continue
        const kOff = k * DIM
        for (let c = 0; c < DIM; c++) {
          const br = o.re[kOff + c] ?? 0
          const bi = o.im[kOff + c] ?? 0
          if (br === 0 && bi === 0) continue
          out.re[rOff + c] = (out.re[rOff + c] ?? 0) + (ar * br - ai * bi)
          out.im[rOff + c] = (out.im[rOff + c] ?? 0) + (ar * bi + ai * br)
        }
      }
    }
    return out
  }

  comm(o: Mat96): Mat96 {
    return this.mul(o).sub(o.mul(this))
  }

  anticomm(o: Mat96): Mat96 {
    return this.mul(o).add(o.mul(this))
  }

  traceRe(): number {
    let acc = 0
    for (let i = 0; i < DIM; i++) {
      acc += this.re[i * DIM + i] ?? 0
    }
    return acc
  }

  frobNorm(): number {
    let acc = 0
    for (let i = 0; i < DIM * DIM; i++) {
      const r = this.re[i] ?? 0
      const im = this.im[i] ?? 0
      acc += r * r + im * im
    }
    return Math.sqrt(acc)
  }

  jConj(): Mat96 {
    const out = new Mat96()
    for (let r = 0; r < DIM; r++) {
      const rr = (r + HALF) % DIM
      for (let c = 0; c < DIM; c++) {
        const cc = (c + HALF) % DIM
        out.re[rr * DIM + cc] = this.re[r * DIM + c] ?? 0
        out.im[rr * DIM + cc] = -(this.im[r * DIM + c] ?? 0)
      }
    }
    return out
  }

  opposite(): Mat96 {
    const out = new Mat96()
    for (let r = 0; r < DIM; r++) {
      const cc = (r + HALF) % DIM
      for (let c = 0; c < DIM; c++) {
        const rr = (c + HALF) % DIM
        out.re[rr * DIM + cc] = this.re[r * DIM + c] ?? 0
        out.im[rr * DIM + cc] = this.im[r * DIM + c] ?? 0
      }
    }
    return out
  }

  toSparse(): SparseEntry[] {
    const list: SparseEntry[] = []
    for (let r = 0; r < DIM; r++) {
      for (let c = 0; c < DIM; c++) {
        const rv = this.re[r * DIM + c] ?? 0
        const iv = this.im[r * DIM + c] ?? 0
        if (rv !== 0 || iv !== 0) {
          list.push({ r, c, re: rv, im: iv })
        }
      }
    }
    return list
  }
}

export function commDenseSparse(a: Mat96, s: readonly SparseEntry[]): Mat96 {
  const out = new Mat96()
  for (const e of s) {
    for (let r = 0; r < DIM; r++) {
      const ar = a.getRe(r, e.r)
      const ai = a.getIm(r, e.r)
      if (ar !== 0 || ai !== 0) {
        out.addAt(r, e.c, ar * e.re - ai * e.im, ar * e.im + ai * e.re)
      }
    }
  }
  for (const e of s) {
    for (let c = 0; c < DIM; c++) {
      const ar = a.getRe(e.c, c)
      const ai = a.getIm(e.c, c)
      if (ar !== 0 || ai !== 0) {
        out.addAt(e.r, c, -(e.re * ar - e.im * ai), -(e.re * ai + e.im * ar))
      }
    }
  }
  return out
}

export function idxP(g: number, ew: number, c: number): number {
  return 16 * g + 4 * ew + c
}

export function idxPbar(g: number, ew: number, c: number): number {
  return HALF + 16 * g + 4 * ew + c
}

export type Mat3 = readonly [
  readonly [C64, C64, C64],
  readonly [C64, C64, C64],
  readonly [C64, C64, C64],
]

export function mat3Zero(): [C64[], C64[], C64[]] {
  return [
    [C0, C0, C0],
    [C0, C0, C0],
    [C0, C0, C0],
  ]
}

export function mat3Diag(d0: number, d1: number, d2: number): [C64[], C64[], C64[]] {
  const m = mat3Zero()
  m[0][0] = c64(d0, 0)
  m[1][1] = c64(d1, 0)
  m[2][2] = c64(d2, 0)
  return m
}

function mat3DagMul(a: readonly (readonly C64[])[], b: readonly (readonly C64[])[]): C64[][] {
  const out = mat3Zero()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let acc = C0
      for (let k = 0; k < 3; k++) {
        acc = cAdd(acc, cMul(cConj(a[k]![i]!), b[k]![j]!))
      }
      out[i]![j] = acc
    }
  }
  return out
}

function mat3Mul(a: readonly (readonly C64[])[], b: readonly (readonly C64[])[]): C64[][] {
  const out = mat3Zero()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let acc = C0
      for (let k = 0; k < 3; k++) {
        acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = acc
    }
  }
  return out
}

function mat3TraceRe(a: readonly (readonly C64[])[]): number {
  return a[0]![0]!.re + a[1]![1]!.re + a[2]![2]!.re
}

export interface YukawaPack {
  readonly yNu: readonly (readonly C64[])[]
  readonly yE: readonly (readonly C64[])[]
  readonly yU: readonly (readonly C64[])[]
  readonly yD: readonly (readonly C64[])[]
  readonly yR: readonly (readonly C64[])[]
}

export function buildGammaF(antiparticleSignFlip = -1): Mat96 {
  const gMat = new Mat96()
  for (let g = 0; g < 3; g++) {
    for (let ew = 0; ew < 4; ew++) {
      const signP = ew < 2 ? -1 : 1
      for (let c = 0; c < 4; c++) {
        gMat.set(idxP(g, ew, c), idxP(g, ew, c), c64(signP, 0))
        gMat.set(idxPbar(g, ew, c), idxPbar(g, ew, c), c64(antiparticleSignFlip * signP, 0))
      }
    }
  }
  return gMat
}

export function buildDiracF(pack: YukawaPack): Mat96 {
  const d = new Mat96()
  for (let g1 = 0; g1 < 3; g1++) {
    for (let g2 = 0; g2 < 3; g2++) {
      const vNu = pack.yNu[g1]![g2]!
      const vE = pack.yE[g1]![g2]!
      d.set(idxP(g1, 2, 0), idxP(g2, 0, 0), vNu)
      d.set(idxP(g2, 0, 0), idxP(g1, 2, 0), cConj(vNu))
      d.set(idxP(g1, 3, 0), idxP(g2, 1, 0), vE)
      d.set(idxP(g2, 1, 0), idxP(g1, 3, 0), cConj(vE))

      d.set(idxPbar(g1, 2, 0), idxPbar(g2, 0, 0), cConj(vNu))
      d.set(idxPbar(g2, 0, 0), idxPbar(g1, 2, 0), vNu)
      d.set(idxPbar(g1, 3, 0), idxPbar(g2, 1, 0), cConj(vE))
      d.set(idxPbar(g2, 1, 0), idxPbar(g1, 3, 0), vE)

      const vU = pack.yU[g1]![g2]!
      const vD = pack.yD[g1]![g2]!
      for (let c = 1; c < 4; c++) {
        d.set(idxP(g1, 2, c), idxP(g2, 0, c), vU)
        d.set(idxP(g2, 0, c), idxP(g1, 2, c), cConj(vU))
        d.set(idxP(g1, 3, c), idxP(g2, 1, c), vD)
        d.set(idxP(g2, 1, c), idxP(g1, 3, c), cConj(vD))

        d.set(idxPbar(g1, 2, c), idxPbar(g2, 0, c), cConj(vU))
        d.set(idxPbar(g2, 0, c), idxPbar(g1, 2, c), vU)
        d.set(idxPbar(g1, 3, c), idxPbar(g2, 1, c), cConj(vD))
        d.set(idxPbar(g2, 1, c), idxPbar(g1, 3, c), vD)
      }

      const vR = pack.yR[g1]![g2]!
      d.set(idxPbar(g1, 0, 0), idxP(g2, 0, 0), vR)
      d.set(idxP(g2, 0, 0), idxPbar(g1, 0, 0), cConj(vR))
    }
  }
  return d
}

export interface SpectralMomentsTS {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
  readonly e: number
  readonly bOverA2: number
  readonly dOverC2: number
  readonly eOverAc: number
  readonly trDf2Matrix: number
  readonly trDf2Formula: number
  readonly trDf2Err: number
  readonly trDf4Matrix: number
  readonly trDf4Formula: number
  readonly trDf4Err: number
}

export function computeSpectralMoments(pack: YukawaPack, dF: Mat96): SpectralMomentsTS {
  const nu2 = mat3DagMul(pack.yNu, pack.yNu)
  const e2 = mat3DagMul(pack.yE, pack.yE)
  const u2 = mat3DagMul(pack.yU, pack.yU)
  const d2 = mat3DagMul(pack.yD, pack.yD)
  const r2 = mat3DagMul(pack.yR, pack.yR)

  const a = mat3TraceRe(nu2) + mat3TraceRe(e2) + 3 * mat3TraceRe(u2) + 3 * mat3TraceRe(d2)
  const b =
    mat3TraceRe(mat3Mul(nu2, nu2)) +
    mat3TraceRe(mat3Mul(e2, e2)) +
    3 * mat3TraceRe(mat3Mul(u2, u2)) +
    3 * mat3TraceRe(mat3Mul(d2, d2))
  const c = mat3TraceRe(r2)
  const d = mat3TraceRe(mat3Mul(r2, r2))
  const e = mat3TraceRe(mat3Mul(r2, nu2))

  const df2 = dF.mul(dF)
  const df4 = df2.mul(df2)
  const trDf2Matrix = df2.traceRe()
  const trDf4Matrix = df4.traceRe()
  const trDf2Formula = 4 * a + 2 * c
  const trDf4Formula = 4 * b + 2 * d + 8 * e

  return {
    a,
    b,
    c,
    d,
    e,
    bOverA2: b / (a * a),
    dOverC2: c > 0 ? d / (c * c) : 0,
    eOverAc: c > 0 ? e / (a * c) : 0,
    trDf2Matrix,
    trDf2Formula,
    trDf2Err: Math.abs(trDf2Matrix - trDf2Formula),
    trDf4Matrix,
    trDf4Formula,
    trDf4Err: Math.abs(trDf4Matrix - trDf4Formula),
  }
}

export function piPs(
  qR: readonly (readonly C64[])[],
  qL: readonly (readonly C64[])[],
  m4: readonly (readonly C64[])[],
): Mat96 {
  const m = new Mat96()
  for (let g = 0; g < 3; g++) {
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 2; r++) {
        for (let k = 0; k < 2; k++) {
          m.set(idxP(g, r, c), idxP(g, k, c), qR[r]![k]!)
          m.set(idxP(g, 2 + r, c), idxP(g, 2 + k, c), qL[r]![k]!)
        }
      }
    }
    for (let ew = 0; ew < 4; ew++) {
      for (let r = 0; r < 4; r++) {
        for (let k = 0; k < 4; k++) {
          m.set(idxPbar(g, ew, r), idxPbar(g, ew, k), m4[r]![k]!)
        }
      }
    }
  }
  return m
}

export function piSm(
  lambda: C64,
  qL: readonly (readonly C64[])[],
  m3: readonly (readonly C64[])[],
): Mat96 {
  const qR: C64[][] = [
    [lambda, C0],
    [C0, cConj(lambda)],
  ]
  const m4: C64[][] = [
    [lambda, C0, C0, C0],
    [C0, m3[0]![0]!, m3[0]![1]!, m3[0]![2]!],
    [C0, m3[1]![0]!, m3[1]![1]!, m3[1]![2]!],
    [C0, m3[2]![0]!, m3[2]![1]!, m3[2]![2]!],
  ]
  return piPs(qR, qL, m4)
}

function quatBasis(): C64[][][] {
  return [
    [
      [C1, C0],
      [C0, C1],
    ],
    [
      [CI, C0],
      [C0, c64(0, -1)],
    ],
    [
      [C0, C1],
      [c64(-1, 0), C0],
    ],
    [
      [C0, CI],
      [CI, C0],
    ],
  ]
}

export function buildPsGenerators(): readonly Mat96[] {
  const z2: C64[][] = [
    [C0, C0],
    [C0, C0],
  ]
  const z4 = (): C64[][] => [
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
  ]
  const qb = quatBasis()
  const gens: Mat96[] = []
  for (const q of qb) gens.push(piPs(q, z2, z4()))
  for (const q of qb) gens.push(piPs(z2, q, z4()))
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const mRe = z4()
      mRe[r]![c] = C1
      gens.push(piPs(z2, z2, mRe))
      const mIm = z4()
      mIm[r]![c] = CI
      gens.push(piPs(z2, z2, mIm))
    }
  }
  return gens
}

export function buildSmGenerators(): readonly Mat96[] {
  const z2: C64[][] = [
    [C0, C0],
    [C0, C0],
  ]
  const z3 = (): C64[][] => mat3Zero()
  const qb = quatBasis()
  const gens: Mat96[] = [piSm(C1, z2, z3()), piSm(CI, z2, z3())]
  for (const q of qb) gens.push(piSm(C0, q, z3()))
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const mRe = z3()
      mRe[r]![c] = C1
      gens.push(piSm(C0, z2, mRe))
      const mIm = z3()
      mIm[r]![c] = CI
      gens.push(piSm(C0, z2, mIm))
    }
  }
  return gens
}

export interface AlgebraAuditTS {
  readonly generatorCount: number
  readonly pairCount: number
  readonly maxGradingComm: number
  readonly maxOrderZero: number
  readonly maxOrderOne: number
  readonly orderOneViolations: number
}

export function auditAlgebra(gens: readonly Mat96[], gammaF: Mat96, dF: Mat96): AlgebraAuditTS {
  const n = gens.length
  const genSparse = gens.map((m) => m.toSparse())
  const oppSparse = gens.map((m) => m.opposite().toSparse())
  let maxGradingComm = 0
  let maxOrderZero = 0
  let maxOrderOne = 0
  let orderOneViolations = 0

  for (let i = 0; i < n; i++) {
    const gc = commDenseSparse(gammaF, genSparse[i]!).frobNorm()
    if (gc > maxGradingComm) maxGradingComm = gc
    const da = commDenseSparse(dF, genSparse[i]!)
    for (let j = 0; j < n; j++) {
      const o0 = commDenseSparse(gens[i]!, oppSparse[j]!).frobNorm()
      if (o0 > maxOrderZero) maxOrderZero = o0
      const o1 = commDenseSparse(da, oppSparse[j]!).frobNorm()
      if (o1 > maxOrderOne) maxOrderOne = o1
      if (o1 > 1e-10) orderOneViolations++
    }
  }

  return {
    generatorCount: n,
    pairCount: n * n,
    maxGradingComm,
    maxOrderZero,
    maxOrderOne,
    orderOneViolations,
  }
}

export function buildD24Bare(keepOnlyOrderOneEdges: boolean): Mat96 {
  const d = new Mat96()
  for (let g = 0; g < 3; g++) {
    for (let b = 0; b < 16; b++) {
      const b0 = (b >> 3) & 1
      const b1 = (b >> 2) & 1
      const b2 = (b >> 1) & 1
      const b3 = b & 1
      const chi = b0 ^ b1 ^ b2 ^ b3
      const ew = 2 * chi + b1
      const col = 2 * b2 + b3
      const pIdx = idxP(g, ew, col)
      const pbIdx = idxPbar(g, ew, col)
      for (let bit = 0; bit < 4; bit++) {
        if (keepOnlyOrderOneEdges && bit < 2) continue
        const nb = b ^ (1 << bit)
        const nb0 = (nb >> 3) & 1
        const nb1 = (nb >> 2) & 1
        const nb2 = (nb >> 1) & 1
        const nb3 = nb & 1
        const nchi = nb0 ^ nb1 ^ nb2 ^ nb3
        const newEw = 2 * nchi + nb1
        const newCol = 2 * nb2 + nb3
        d.set(pIdx, idxP(g, newEw, newCol), C1)
        d.set(pbIdx, idxPbar(g, newEw, newCol), C1)
      }
    }
  }
  return d
}

export interface Cell24GeometryTS {
  readonly vertexCount: number
  readonly edgeCount: number
  readonly degreeMin: number
  readonly degreeMax: number
  readonly q4HalfIntEdges: number
  readonly group2tClosed: boolean
  readonly trA1: number
  readonly trA2: number
  readonly trA3: number
  readonly trA4: number
  readonly eigenvaluesSorted: readonly number[]
  readonly cosetQuotientDiag: number
  readonly cosetQuotientOffdiag: number
  readonly bare2tSingularValues: readonly [number, number, number]
  readonly zeta9TwistSingularValues: readonly [number, number, number]
}

function qmul(a: readonly number[], b: readonly number[]): [number, number, number, number] {
  return [
    (a[0]! * b[0]! - a[1]! * b[1]! - a[2]! * b[2]! - a[3]! * b[3]!) / 2,
    (a[0]! * b[1]! + a[1]! * b[0]! + a[2]! * b[3]! - a[3]! * b[2]!) / 2,
    (a[0]! * b[2]! - a[1]! * b[3]! + a[2]! * b[0]! + a[3]! * b[1]!) / 2,
    (a[0]! * b[3]! + a[1]! * b[2]! - a[2]! * b[1]! + a[3]! * b[0]!) / 2,
  ]
}

export function build24CellGeometry(dropEdge?: readonly [number, number]): Cell24GeometryTS {
  const verts: [number, number, number, number][] = []
  for (let axis = 0; axis < 4; axis++) {
    for (const sgn of [2, -2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[axis] = sgn
      verts.push(v)
    }
  }
  const evenV: [number, number, number, number][] = []
  const oddV: [number, number, number, number][] = []
  for (let mask = 0; mask < 16; mask++) {
    const v: [number, number, number, number] = [0, 0, 0, 0]
    let negs = 0
    for (let k = 0; k < 4; k++) {
      if ((mask >> k) & 1) {
        v[k] = -1
        negs++
      } else {
        v[k] = 1
      }
    }
    if (negs % 2 === 0) evenV.push(v)
    else oddV.push(v)
  }
  verts.push(...evenV, ...oddV)

  const vKey = (v: readonly number[]): string => v.join(',')
  const vSet = new Set(verts.map(vKey))
  let group2tClosed = true
  for (const a of verts) {
    for (const b of verts) {
      if (!vSet.has(vKey(qmul(a, b)))) group2tClosed = false
    }
  }

  const adj: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  const degs = new Array<number>(24).fill(0)
  let edgeDouble = 0
  let q4Double = 0
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let dot2 = 0
      for (let k = 0; k < 4; k++) dot2 += verts[i]![k]! * verts[j]![k]!
      if (dot2 === 2) {
        if (dropEdge && ((i === dropEdge[0] && j === dropEdge[1]) || (i === dropEdge[1] && j === dropEdge[0]))) {
          continue
        }
        adj[i]![j] = 1
        degs[i] = (degs[i] ?? 0) + 1
        edgeDouble++
        if (i >= 8 && j >= 8) q4Double++
      }
    }
  }

  const mul24 = (x: number[][], y: number[][]): number[][] => {
    const out: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
    for (let r = 0; r < 24; r++) {
      for (let k = 0; k < 24; k++) {
        const xrk = x[r]![k]!
        if (xrk === 0) continue
        for (let c = 0; c < 24; c++) {
          out[r]![c] = out[r]![c]! + xrk * y[k]![c]!
        }
      }
    }
    return out
  }
  const a2 = mul24(adj, adj)
  const a3 = mul24(a2, adj)
  const a4 = mul24(a2, a2)
  let trA1 = 0
  let trA2 = 0
  let trA3 = 0
  let trA4 = 0
  for (let i = 0; i < 24; i++) {
    trA1 += adj[i]![i]!
    trA2 += a2[i]![i]!
    trA3 += a3[i]![i]!
    trA4 += a4[i]![i]!
  }

  const m = adj.map((row) => [...row])
  for (let sweep = 0; sweep < 40; sweep++) {
    let maxOff = 0
    for (let p = 0; p < 24; p++) {
      for (let q = p + 1; q < 24; q++) {
        const apq = m[p]![q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-15) continue
        const app = m[p]![p]!
        const aqq = m[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        for (let i = 0; i < 24; i++) {
          if (i !== p && i !== q) {
            const mip = m[i]![p]!
            const miq = m[i]![q]!
            m[i]![p] = c * mip - s * miq
            m[p]![i] = m[i]![p]!
            m[i]![q] = s * mip + c * miq
            m[q]![i] = m[i]![q]!
          }
        }
        m[p]![p] = c * c * app - 2 * s * c * apq + s * s * aqq
        m[q]![q] = s * s * app + 2 * s * c * apq + c * c * aqq
        m[p]![q] = 0
        m[q]![p] = 0
      }
    }
    if (maxOff < 1e-14) break
  }
  const eigenvaluesSorted = Array.from({ length: 24 }, (_, i) => m[i]![i]!).sort((a, b) => b - a)

  let qDiag = 0
  let qOff = 0
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) qDiag += adj[i]![j]!
    for (let j = 8; j < 16; j++) qOff += adj[i]![j]!
  }
  qDiag /= 8
  qOff /= 8

  const theta = (2 * Math.PI) / 9
  const z9 = [
    Math.abs(2 * Math.cos(theta)),
    Math.abs(2 * Math.cos(theta + (2 * Math.PI) / 3)),
    Math.abs(2 * Math.cos(theta + (4 * Math.PI) / 3)),
  ].sort((a, b) => b - a) as [number, number, number]

  return {
    vertexCount: 24,
    edgeCount: edgeDouble / 2,
    degreeMin: Math.min(...degs),
    degreeMax: Math.max(...degs),
    q4HalfIntEdges: q4Double / 2,
    group2tClosed,
    trA1,
    trA2,
    trA3,
    trA4,
    eigenvaluesSorted,
    cosetQuotientDiag: qDiag,
    cosetQuotientOffdiag: qOff,
    bare2tSingularValues: [8, 4, 4],
    zeta9TwistSingularValues: z9,
  }
}

export interface GaugeTraceAuditTS {
  readonly trY2OneGenP: number
  readonly trT3l2OneGenP: number
  readonly trT3c2OneGenP: number
  readonly trQ2OneGenP: number
  readonly trT3lYOneGenP: number
  readonly trY2Full96: number
  readonly trT3l2Full96: number
  readonly trT3c2Full96: number
  readonly trQ2Full96: number
  readonly sin2ThetaWGut: number
  readonly g1GutNormSqFactor: number
  readonly anomalyTrY: number
  readonly anomalyTrY3: number
  readonly anomalyTrT3l2Y: number
  readonly anomalyTrT3c2Y: number
}

export function buildGaugeTraces(perturbY?: { ew: number; c: number; delta: number }): GaugeTraceAuditTS {
  const yMat = new Mat96()
  const t3lMat = new Mat96()
  const t3cMat = new Mat96()
  const qMat = new Mat96()

  const yCharge = (ew: number, c: number): number => {
    const qR = ew === 0 ? 0.5 : ew === 1 ? -0.5 : 0
    const bl = c === 0 ? -0.5 : 1 / 6
    const extra = perturbY && perturbY.ew === ew && perturbY.c === c ? perturbY.delta : 0
    return qR + bl + extra
  }
  const t3lCharge = (ew: number): number => (ew === 2 ? 0.5 : ew === 3 ? -0.5 : 0)
  const t3cCharge = (c: number): number => (c === 1 ? 0.5 : c === 2 ? -0.5 : 0)

  for (let g = 0; g < 3; g++) {
    for (let ew = 0; ew < 4; ew++) {
      for (let c = 0; c < 4; c++) {
        const y = yCharge(ew, c)
        const t3l = t3lCharge(ew)
        const t3c = t3cCharge(c)
        const q = t3l + y
        const ip = idxP(g, ew, c)
        const ipb = idxPbar(g, ew, c)
        yMat.set(ip, ip, c64(y))
        yMat.set(ipb, ipb, c64(-y))
        t3lMat.set(ip, ip, c64(t3l))
        t3lMat.set(ipb, ipb, c64(-t3l))
        t3cMat.set(ip, ip, c64(t3c))
        t3cMat.set(ipb, ipb, c64(-t3c))
        qMat.set(ip, ip, c64(q))
        qMat.set(ipb, ipb, c64(-q))
      }
    }
  }

  const trY2Full96 = yMat.mul(yMat).traceRe()
  const trT3l2Full96 = t3lMat.mul(t3lMat).traceRe()
  const trT3c2Full96 = t3cMat.mul(t3cMat).traceRe()
  const trQ2Full96 = qMat.mul(qMat).traceRe()

  let trY = 0
  let trY3 = 0
  let trT3l2Y = 0
  let trT3c2Y = 0
  let trT3lY = 0
  for (let ew = 0; ew < 4; ew++) {
    const chiSgn = ew >= 2 ? 1 : -1
    for (let c = 0; c < 4; c++) {
      const y = yCharge(ew, c)
      const t3l = t3lCharge(ew)
      const t3c = t3cCharge(c)
      trY += chiSgn * y
      trY3 += chiSgn * y * y * y
      trT3l2Y += chiSgn * t3l * t3l * y
      trT3c2Y += chiSgn * t3c * t3c * y
      trT3lY += t3l * y
    }
  }

  return {
    trY2OneGenP: trY2Full96 / 6,
    trT3l2OneGenP: trT3l2Full96 / 6,
    trT3c2OneGenP: trT3c2Full96 / 6,
    trQ2OneGenP: trQ2Full96 / 6,
    trT3lYOneGenP: trT3lY,
    trY2Full96,
    trT3l2Full96,
    trT3c2Full96,
    trQ2Full96,
    sin2ThetaWGut: trT3l2Full96 / trQ2Full96,
    g1GutNormSqFactor: trY2Full96 / trT3l2Full96,
    anomalyTrY: trY,
    anomalyTrY3: trY3,
    anomalyTrT3l2Y: trT3l2Y,
    anomalyTrT3c2Y: trT3c2Y,
  }
}

export function betaSm2Loop(s: readonly [number, number, number, number, number]): [number, number, number, number, number] {
  const [g1, g2, g3, yt, lam] = s
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const g1s = g1 * g1
  const g2s = g2 * g2
  const g3s = g3 * g3
  const yts = yt * yt
  const gys = 0.6 * g1s

  const dg1_1 = (41 / 10) * g1 * g1s
  const dg2_1 = (-19 / 6) * g2 * g2s
  const dg3_1 = -7 * g3 * g3s
  const dyt_1 = yt * (4.5 * yts - 8 * g3s - 2.25 * g2s - (17 / 20) * g1s)
  const dlam_1 =
    24 * lam * lam +
    12 * lam * yts -
    6 * yts * yts -
    3 * lam * (3 * g2s + gys) +
    0.375 * (2 * g2s * g2s + (g2s + gys) * (g2s + gys))

  const dg1_2 = g1 * g1s * ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * yts)
  const dg2_2 = g2 * g2s * ((9 / 10) * g1s + (35 / 6) * g2s + 12 * g3s - 1.5 * yts)
  const dg3_2 = g3 * g3s * ((11 / 10) * g1s + 4.5 * g2s - 26 * g3s - 2 * yts)
  const dyt_2 =
    yt *
    (-12 * yts * yts +
      6 * lam * lam -
      12 * lam * yts +
      yts * ((131 / 16) * gys + (225 / 16) * g2s + 36 * g3s) +
      (1187 / 216) * gys * gys -
      0.75 * g2s * gys +
      (19 / 9) * gys * g3s -
      (23 / 4) * g2s * g2s +
      9 * g2s * g3s -
      108 * g3s * g3s)
  const dlam_2 =
    -312 * lam * lam * lam -
    144 * lam * lam * yts +
    36 * lam * lam * (3 * g2s + gys) -
    3 * lam * yts * yts +
    lam * yts * ((85 / 6) * gys + 22.5 * g2s + 80 * g3s) +
    lam * ((-73 / 8) * g2s * g2s + (39 / 4) * g2s * gys + (629 / 24) * gys * gys) +
    30 * yts * yts * yts -
    yts * yts * (32 * g3s + (8 / 3) * gys) -
    (9 / 4) * yts * g2s * g2s +
    (21 / 2) * yts * g2s * gys -
    (19 / 4) * yts * gys * gys +
    (305 / 16) * g2s * g2s * g2s -
    (289 / 48) * g2s * g2s * gys -
    (559 / 48) * g2s * gys * gys -
    (379 / 48) * gys * gys * gys

  return [
    k1 * dg1_1 + k2 * dg1_2,
    k1 * dg2_1 + k2 * dg2_2,
    k1 * dg3_1 + k2 * dg3_2,
    k1 * dyt_1 + k2 * dyt_2,
    k1 * dlam_1 + k2 * dlam_2,
  ]
}

export function rk4Sm(
  s0: readonly [number, number, number, number, number],
  muStart: number,
  muEnd: number,
  steps: number,
): [number, number, number, number, number] {
  const s: [number, number, number, number, number] = [s0[0], s0[1], s0[2], s0[3], s0[4]]
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i++) {
    const k1 = betaSm2Loop(s)
    const s2: [number, number, number, number, number] = [
      s[0] + 0.5 * dt * k1[0],
      s[1] + 0.5 * dt * k1[1],
      s[2] + 0.5 * dt * k1[2],
      s[3] + 0.5 * dt * k1[3],
      s[4] + 0.5 * dt * k1[4],
    ]
    const k2 = betaSm2Loop(s2)
    const s3: [number, number, number, number, number] = [
      s[0] + 0.5 * dt * k2[0],
      s[1] + 0.5 * dt * k2[1],
      s[2] + 0.5 * dt * k2[2],
      s[3] + 0.5 * dt * k2[3],
      s[4] + 0.5 * dt * k2[4],
    ]
    const k3 = betaSm2Loop(s3)
    const s4: [number, number, number, number, number] = [
      s[0] + dt * k3[0],
      s[1] + dt * k3[1],
      s[2] + dt * k3[2],
      s[3] + dt * k3[3],
      s[4] + dt * k3[4],
    ]
    const k4 = betaSm2Loop(s4)
    for (let j = 0; j < 5; j++) {
      s[j] = s[j]! + (dt / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!)
    }
  }
  return s
}

type State8 = [number, number, number, number, number, number, number, number]

// Coupled 2-loop SM + 1-loop (y_nu, lambda_{H sigma}, lambda_sigma) portal RGEs
// (Chamseddine-Connes 2012 / Elias-Miro et al. 2012 approximation; 2-loop portal terms
// and the 1-loop Majorana Yukawa y_R loop above m_sigma are explicitly omitted).
function betaCoupledSigma(s: readonly [number, number, number, number, number, number, number, number]): State8 {
  const [g1, g2, g3, yt, ynu, lamH, lamHs, lamS] = s
  const [dg1, dg2, dg3, dyt0, dlam0] = betaSm2Loop([g1, g2, g3, yt, lamH])
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const g1s = g1 * g1
  const g2s = g2 * g2
  const gys = 0.6 * g1s
  const yts = yt * yt
  const ynus = ynu * ynu

  const dyt = dyt0 + k1 * yt * ynus
  const dynu = k1 * ynu * (2.5 * ynus + 3 * yts - 2.25 * g2s - (9 / 20) * g1s)
  const dlamH = dlam0 + k1 * (0.5 * lamHs * lamHs + 4 * lamH * ynus - 2 * ynus * ynus)
  const dlamHs =
    k1 * lamHs * (12 * lamH + 6 * lamS + 4 * lamHs + 6 * yts + 2 * ynus - 4.5 * g2s - 1.5 * gys)
  const dlamS = k1 * (18 * lamS * lamS + 2 * lamHs * lamHs)
  return [dg1, dg2, dg3, dyt, dynu, dlamH, dlamHs, dlamS]
}

function rk4Coupled(s0: State8, muStart: number, muEnd: number, steps: number): State8 {
  const s: State8 = [...s0]
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i++) {
    const k1 = betaCoupledSigma(s)
    const s2 = s.map((v, j) => v + 0.5 * dt * k1[j]!) as State8
    const k2 = betaCoupledSigma(s2)
    const s3 = s.map((v, j) => v + 0.5 * dt * k2[j]!) as State8
    const k3 = betaCoupledSigma(s3)
    const s4 = s.map((v, j) => v + dt * k3[j]!) as State8
    const k4 = betaCoupledSigma(s4)
    for (let j = 0; j < 8; j++) {
      s[j] = s[j]! + (dt / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!)
    }
  }
  return s
}

export interface SigmaSweepRowTS {
  readonly rho: number
  readonly mSigmaGev: number
  readonly bOverA2: number
  readonly ytUvMatched: number
  readonly ytAtMt: number
  readonly mtMsbarGev: number
  readonly lambdaHUv: number
  readonly lambdaHsUv: number
  readonly lambdaSUv: number
  readonly lambdaHAtMs: number
  readonly thresholdShift: number
  readonly lambdaEffAtMs: number
  readonly lambdaHAtMt: number
  readonly mhPredGev: number
  readonly vacuumStableAtMs: boolean
}

function evalSigmaGivenYtUv(
  sUv: readonly [number, number, number, number, number],
  lambdaUv: number,
  mSigma: number,
  rho: number,
  ytUv: number,
  stepsHi: number,
  stepsLo: number,
  applyThresholdShift: boolean,
) {
  const g2s = sUv[1] * sUv[1]
  const a = 3 + rho * rho
  const b = 3 + rho ** 4
  const lamHUv = (4 * g2s * b) / (a * a)
  const lamSUv = 8 * g2s
  const lamHsUv = (16 * g2s * rho * rho) / a

  const sMs = rk4Coupled(
    [sUv[0], sUv[1], sUv[2], ytUv, rho * ytUv, lamHUv, lamHsUv, lamSUv],
    lambdaUv,
    mSigma,
    stepsHi,
  )
  const shift = applyThresholdShift ? (sMs[6] * sMs[6]) / (4 * sMs[7]) : 0
  const lamEff = sMs[5] - shift
  const sMt = rk4Sm([sMs[0], sMs[1], sMs[2], sMs[3], lamEff], mSigma, M_T_POLE_GEV, stepsLo)
  return { sMs, sMt, lamHUv, lamHsUv, lamSUv, shift, lamEff }
}

export function evalSigmaPoint(
  sUv: readonly [number, number, number, number, number],
  lambdaUv: number,
  mSigma: number,
  rho: number,
  stepsHi: number,
  stepsLo: number,
  applyThresholdShift = true,
): SigmaSweepRowTS {
  const a = 3 + rho * rho
  const b = 3 + rho ** 4
  const bOverA2 = b / (a * a)

  let y0 = sUv[3]
  const r0 = evalSigmaGivenYtUv(sUv, lambdaUv, mSigma, rho, y0, stepsHi, stepsLo, applyThresholdShift)
  let f0 = r0.sMt[3] - Y_T_MT_PDG

  let y1 = y0 * 0.99
  let res = evalSigmaGivenYtUv(sUv, lambdaUv, mSigma, rho, y1, stepsHi, stepsLo, applyThresholdShift)
  let f1 = res.sMt[3] - Y_T_MT_PDG

  for (let iter = 0; iter < 10; iter++) {
    if (Math.abs(f1) < 1e-12) break
    const denom = f1 - f0
    if (Math.abs(denom) < 1e-18) break
    const y2 = y1 - (f1 * (y1 - y0)) / denom
    y0 = y1
    f0 = f1
    y1 = y2
    res = evalSigmaGivenYtUv(sUv, lambdaUv, mSigma, rho, y1, stepsHi, stepsLo, applyThresholdShift)
    f1 = res.sMt[3] - Y_T_MT_PDG
  }

  const { sMs, sMt, lamHUv, lamHsUv, lamSUv, shift, lamEff } = res
  const ytAtMt = sMt[3]
  const mtMsbarGev = (ytAtMt * V_EW_GEV) / Math.SQRT2
  const mh = sMt[4] > 0 ? Math.sqrt(2 * sMt[4]) * V_EW_GEV : -Math.sqrt(-2 * sMt[4]) * V_EW_GEV

  return {
    rho,
    mSigmaGev: mSigma,
    bOverA2,
    ytUvMatched: y1,
    ytAtMt,
    mtMsbarGev,
    lambdaHUv: lamHUv,
    lambdaHsUv: lamHsUv,
    lambdaSUv: lamSUv,
    lambdaHAtMs: sMs[5],
    thresholdShift: shift,
    lambdaEffAtMs: lamEff,
    lambdaHAtMt: sMt[4],
    mhPredGev: mh,
    vacuumStableAtMs: lamEff > 0,
  }
}

export function buildCanonicalFullPack(): YukawaPack {
  const yNu = mat3Diag(0.05, 0.25, 1.0)
  yNu[0][2] = c64(0.04, 0.03)
  yNu[2][0] = c64(0.04, -0.03)
  const yE = mat3Diag(0.002, 0.06, 0.35)
  const yU = mat3Diag(0.01, 0.12, 1.0)
  yU[1][2] = c64(0.05, 0.02)
  yU[2][1] = c64(0.05, -0.02)
  const yD = mat3Diag(0.005, 0.04, 0.28)
  const yR = mat3Diag(0.3, 0.7, 1.5)
  yR[0][1] = c64(0.11, 0.07)
  yR[1][0] = c64(0.11, 0.07)
  yR[1][2] = c64(0.19, -0.13)
  yR[2][1] = c64(0.19, -0.13)
  return { yNu, yE, yU, yD, yR }
}

export function runFullMirrorTS(mode: 'smoke' | 'full') {
  const rgeSteps = mode === 'smoke' ? 2000 : 8000
  const hiSteps = mode === 'smoke' ? 500 : 1500
  const loSteps = mode === 'smoke' ? 1500 : 4500

  const gammaF = buildGammaF()
  const fullPack = buildCanonicalFullPack()
  const dF = buildDiracF(fullPack)
  const id96 = Mat96.identity()

  const ko = {
    gammaSqErr: gammaF.mul(gammaF).sub(id96).frobNorm(),
    gammaHermErr: gammaF.dagger().sub(gammaF).frobNorm(),
    gammaTrace: gammaF.traceRe(),
    dfHermErr: dF.dagger().sub(dF).frobNorm(),
    dfGammaAnticommErr: dF.anticomm(gammaF).frobNorm(),
    jDfCommErr: dF.jConj().sub(dF).frobNorm(),
    jGammaAnticommErr: gammaF.jConj().add(gammaF).frobNorm(),
  }

  const psGens = buildPsGenerators()
  const smGens = buildSmGenerators()
  const auditSm = auditAlgebra(smGens, gammaF, dF)
  const auditPs = auditAlgebra(psGens, gammaF, dF)

  const z2: C64[][] = [
    [C0, C0],
    [C0, C0],
  ]
  const z4 = (): C64[][] => [
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
    [C0, C0, C0, C0],
  ]
  const qJ: C64[][] = [
    [C0, C1],
    [c64(-1, 0), C0],
  ]
  const aHrOff = piPs(qJ, z2, z4())
  const bCi = piSm(CI, z2, mat3Zero())
  const obsHrBeta = dF.comm(aHrOff).comm(aHrOff.opposite()).frobNorm()

  const m4Lq = z4()
  m4Lq[0]![1] = C1
  const aLq = piPs(z2, z2, m4Lq)
  const obsM4Leptoquark = dF.comm(aLq).comm(bCi.opposite()).frobNorm()

  const qRU1: C64[][] = [
    [C1, C0],
    [C0, C1],
  ]
  const aU1Mismatch = piPs(qRU1, z2, z4())
  const m4LepI = z4()
  m4LepI[0]![0] = CI
  const obsU1LambdaNeqMu = dF.comm(aU1Mismatch).comm(piPs(z2, z2, m4LepI).opposite()).frobNorm()

  const cell24 = build24CellGeometry()
  const d24Bare = buildD24Bare(false)
  const d24Proj = buildD24Bare(true)
  const bare24Audit = {
    hermErr: d24Bare.dagger().sub(d24Bare).frobNorm(),
    gammaAnticommErr: d24Bare.anticomm(gammaF).frobNorm(),
    jCommErr: d24Bare.jConj().sub(d24Bare).frobNorm(),
    smAudit: auditAlgebra(smGens, gammaF, d24Bare),
    psAudit: auditAlgebra(psGens, gammaF, d24Bare),
    projSmAudit: auditAlgebra(smGens, gammaF, d24Proj),
  }

  const momentsFull = computeSpectralMoments(fullPack, dF)

  const m2t = mat3Zero()
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (i !== j) m2t[i]![j] = C1
    }
  }
  const pack2t: YukawaPack = { yNu: m2t, yE: m2t, yU: m2t, yD: m2t, yR: m2t }
  const moments2t = computeSpectralMoments(pack2t, buildDiracF(pack2t))

  const yTop = mat3Diag(0, 0, 1)
  const packTopGut: YukawaPack = { yNu: yTop, yE: mat3Zero(), yU: yTop, yD: mat3Zero(), yR: yTop }
  const momentsTopGut = computeSpectralMoments(packTopGut, buildDiracF(packTopGut))

  const gaugeTraces = buildGaugeTraces()

  // Gauge triangle 2-loop audit
  const alpha1Inv = 0.6 * (1 - SIN2_THETA_W_MZ_PDG) * ALPHA_EM_INV_MZ_PDG
  const alpha2Inv = SIN2_THETA_W_MZ_PDG * ALPHA_EM_INV_MZ_PDG
  const alpha3Inv = 1 / ALPHA_S_MZ_PDG
  const g1Mz = Math.sqrt((4 * Math.PI) / alpha1Inv)
  const g2Mz = Math.sqrt((4 * Math.PI) / alpha2Inv)
  const g3Mz = Math.sqrt((4 * Math.PI) / alpha3Inv)

  const sMzFromMt = rk4Sm([g1Mz, g2Mz, g3Mz, Y_T_MT_PDG, LAMBDA_H_MT_PDG], M_T_POLE_GEV, M_Z_GEV, Math.floor(rgeSteps / 4))
  const ytMz = sMzFromMt[3]
  const lamMz = sMzFromMt[4]

  let s: [number, number, number, number, number] = [g1Mz, g2Mz, g3Mz, ytMz, lamMz]
  const tMin = Math.log(M_Z_GEV)
  const tMax = Math.log(1e19)
  const dt = (tMax - tMin) / rgeSteps
  let mu12 = 0
  let gAt12: [number, number, number] = [0, 0, 0]
  let mu13 = 0
  let gAt13: [number, number, number] = [0, 0, 0]
  let mu23 = 0
  let gAt23: [number, number, number] = [0, 0, 0]

  for (let i = 1; i <= rgeSteps; i++) {
    const prev: [number, number, number, number, number] = [...s]
    const tPrev = tMin + (i - 1) * dt
    const k1 = betaSm2Loop(s)
    const s2 = s.map((v, j) => v + 0.5 * dt * k1[j]!) as [number, number, number, number, number]
    const k2 = betaSm2Loop(s2)
    const s3 = s.map((v, j) => v + 0.5 * dt * k2[j]!) as [number, number, number, number, number]
    const k3 = betaSm2Loop(s3)
    const s4 = s.map((v, j) => v + dt * k3[j]!) as [number, number, number, number, number]
    const k4 = betaSm2Loop(s4)
    s = s.map((v, j) => v + (dt / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!)) as [
      number,
      number,
      number,
      number,
      number,
    ]

    const checkCross = (a0: number, a1: number, b0: number, b1: number): number | null => {
      const d0 = a0 - b0
      const d1 = a1 - b1
      if (d0 * d1 <= 0 && Math.abs(d1 - d0) > 0) {
        return Math.max(0, Math.min(1, -d0 / (d1 - d0)))
      }
      return null
    }

    if (mu12 === 0) {
      const f = checkCross(prev[0], s[0], prev[1], s[1])
      if (f !== null) {
        mu12 = Math.exp(tPrev + f * dt)
        gAt12 = [prev[0] + f * (s[0] - prev[0]), prev[1] + f * (s[1] - prev[1]), prev[2] + f * (s[2] - prev[2])]
      }
    }
    if (mu13 === 0) {
      const f = checkCross(prev[0], s[0], prev[2], s[2])
      if (f !== null) {
        mu13 = Math.exp(tPrev + f * dt)
        gAt13 = [prev[0] + f * (s[0] - prev[0]), prev[1] + f * (s[1] - prev[1]), prev[2] + f * (s[2] - prev[2])]
      }
    }
    if (mu23 === 0) {
      const f = checkCross(prev[1], s[1], prev[2], s[2])
      if (f !== null) {
        mu23 = Math.exp(tPrev + f * dt)
        gAt23 = [prev[0] + f * (s[0] - prev[0]), prev[1] + f * (s[1] - prev[1]), prev[2] + f * (s[2] - prev[2])]
      }
    }
  }

  const sUp12 = rk4Sm([g1Mz, g2Mz, g3Mz, ytMz, lamMz], M_Z_GEV, mu12, Math.floor(rgeSteps / 2))
  const gU12 = 0.5 * (gAt12[0] + gAt12[1])
  const sDn12 = rk4Sm([gU12, gU12, gU12, sUp12[3], sUp12[4]], mu12, M_Z_GEV, Math.floor(rgeSteps / 2))
  const gy12Sq = 0.6 * sDn12[0] * sDn12[0]
  const downFromMu12Sin2w = gy12Sq / (sDn12[1] * sDn12[1] + gy12Sq)
  const downFromMu12Alphas = (sDn12[2] * sDn12[2]) / (4 * Math.PI)

  const sUp23 = rk4Sm([g1Mz, g2Mz, g3Mz, ytMz, lamMz], M_Z_GEV, mu23, Math.floor(rgeSteps / 2))
  const gU23 = 0.5 * (gAt23[1] + gAt23[2])
  const sDn23 = rk4Sm([gU23, gU23, gU23, sUp23[3], sUp23[4]], mu23, M_Z_GEV, Math.floor(rgeSteps / 2))
  const gy23Sq = 0.6 * sDn23[0] * sDn23[0]
  const downFromMu23Sin2w = gy23Sq / (sDn23[1] * sDn23[1] + gy23Sq)
  const downFromMu23Alphas = (sDn23[2] * sDn23[2]) / (4 * Math.PI)

  const b1Sm = 41 / 10
  const b2Sm = -19 / 6
  const b3Sm = -7
  const b4Ps = -23 / 3
  const b2lPs = -3
  const b2rPs = 11 / 3
  const b1EffPs = 0.6 * b2rPs + 0.4 * b4Ps
  const m11 = b1Sm - b2Sm
  const m12 = b1EffPs - b2lPs
  const m21 = b2Sm - b3Sm
  const m22 = b2lPs - b4Ps
  const r1 = alpha1Inv - alpha2Inv
  const r2 = alpha2Inv - alpha3Inv
  const det = m11 * m22 - m12 * m21
  const xPs = (r1 * m22 - r2 * m12) / det
  const yGut = (m11 * r2 - m21 * r1) / det
  const patiSalamMPsGev = M_Z_GEV * Math.exp(2 * Math.PI * xPs)
  const patiSalamMGutGev = patiSalamMPsGev * Math.exp(2 * Math.PI * yGut)
  const patiSalamAlphaGutInv = alpha3Inv - b3Sm * xPs - b4Ps * yGut

  const sMtBase = rk4Sm([g1Mz, g2Mz, g3Mz, ytMz, lamMz], M_Z_GEV, M_T_POLE_GEV, Math.floor(rgeSteps / 4))
  const sMtPdgInit: [number, number, number, number, number] = [
    sMtBase[0],
    sMtBase[1],
    sMtBase[2],
    Y_T_MT_PDG,
    LAMBDA_H_MT_PDG,
  ]
  const sUv1e17 = rk4Sm(sMtPdgInit, M_T_POLE_GEV, 1e17, rgeSteps)
  const sUv1e15 = rk4Sm(sMtPdgInit, M_T_POLE_GEV, 1e15, rgeSteps)

  const evalBare = (label: string, scale: number, gUv: readonly [number, number, number], bOverA2: number, ytUv: number) => {
    const g2Uv = gUv[1]
    const lamSm = 4 * g2Uv * g2Uv * bOverA2
    const lamCcm = g2Uv * g2Uv * bOverA2
    const sLo = rk4Sm([gUv[0], gUv[1], gUv[2], ytUv, lamSm], scale, M_T_POLE_GEV, rgeSteps)
    const mh = Math.sqrt(2 * Math.max(0, sLo[4])) * V_EW_GEV
    const mt = (sLo[3] * V_EW_GEV) / Math.SQRT2
    return {
      label,
      lambdaScaleGev: scale,
      bOverA2,
      g2AtLambda: g2Uv,
      ytAtLambda: ytUv,
      lambdaHSmAtLambda: lamSm,
      lambdaHCcmAtLambda: lamCcm,
      ytAtMt: sLo[3],
      mtPredGev: mt,
      lambdaHAtMt: sLo[4],
      mhPredGev: mh,
      deltaMhVsPdgGev: mh - M_H_PDG_GEV,
      ruledOutGt5Sigma: Math.abs(mh - M_H_PDG_GEV) > 0.55,
    }
  }

  const gU1e17 = sUv1e17[1]
  const gU1e15 = sUv1e15[1]
  const bareCandidates = [
    evalBare('bare_24cell_2T_sumrule_1e17', 1e17, [gU1e17, gU1e17, gU1e17], moments2t.bOverA2, gU1e17 / Math.sqrt(3)),
    evalBare('bare_ccm_ynu_eq_yu_sumrule_1e15', 1e15, [gU1e15, gU1e15, gU1e15], momentsTopGut.bOverA2, gU1e15),
    evalBare('bare_ccm_ynu_eq_yu_sumrule_1e17', 1e17, [gU1e17, gU1e17, gU1e17], momentsTopGut.bOverA2, gU1e17),
    evalBare('bare_ccm_ynu_eq_yu_ir_yt_1e17', 1e17, [sUv1e17[0], sUv1e17[1], sUv1e17[2]], momentsTopGut.bOverA2, sUv1e17[3]),
    evalBare('bare_ccm_ynu_zero_ir_yt_1e17', 1e17, [sUv1e17[0], sUv1e17[1], sUv1e17[2]], 1 / 3, sUv1e17[3]),
  ]

  const rhos = [0.0, 0.8, 1.0, 1.15, 1.24, 1.25, 1.28, 1.3]
  const sigmaSweep = rhos.map((rho) => evalSigmaPoint(sUv1e17, 1e17, 1e13, rho, hiSteps, loSteps))

  let loR = 1.15
  let hiR = 1.29
  for (let k = 0; k < 40; k++) {
    const mid = 0.5 * (loR + hiR)
    const pt = evalSigmaPoint(sUv1e17, 1e17, 1e13, mid, hiSteps, loSteps)
    if (pt.mhPredGev > M_H_PDG_GEV) loR = mid
    else hiR = mid
  }
  const rhoStar = 0.5 * (loR + hiR)
  const atRhoStarMs1e13 = evalSigmaPoint(sUv1e17, 1e17, 1e13, rhoStar, hiSteps, loSteps)
  const atRhoStarMs1e11 = evalSigmaPoint(sUv1e17, 1e17, 1e11, rhoStar, hiSteps, loSteps)
  const atRhoStarMs1e15 = evalSigmaPoint(sUv1e17, 1e17, 1e15, rhoStar, hiSteps, loSteps)

  return {
    ko,
    auditSm,
    auditPs,
    obstructions: {
      hrOffdiagBetaFrob: obsHrBeta,
      m4LeptoquarkFrob: obsM4Leptoquark,
      u1LambdaNeqMuFrob: obsU1LambdaNeqMu,
    },
    bare24Audit,
    cell24,
    momentsFull,
    moments2t,
    momentsTopGut,
    gaugeTraces,
    sUv1e17,
    triangle: {
      g1Mz,
      g2Mz,
      g3Mz,
      mu12Gev: mu12,
      gAt12,
      mu13Gev: mu13,
      gAt13,
      mu23Gev: mu23,
      gAt23,
      triangleDecades: Math.log10(mu23 / mu12),
      downFromMu12Sin2w,
      downFromMu12Alphas,
      downFromMu23Sin2w,
      downFromMu23Alphas,
      patiSalamMPsGev,
      patiSalamMGutGev,
      patiSalamAlphaGutInv,
    },
    bareCandidates,
    sigma: {
      rhoStabilityWall: Math.pow(3, 0.25),
      rhoStar,
      atRhoStarMs1e13,
      atRhoStarMs1e11,
      atRhoStarMs1e15,
      sigmaSweep,
    },
  }
}
