// Polynomial-Distance 4D Homological-Product GF(3) Single-Shot qLDPC Codes,
// Rigorous Peierls Cutset Finite Upper Bounds on beta_f({3,4,3,4}),
// 4-Cycle Kikuchi Cluster-Variation Method (CVM), and Compact Boundaryless
// {3,4,3,4} Quotient (M_64, M_512) Ising & q = 3 Potts Monte Carlo vs Flat D_4.
//
// Strictly deterministic (exact 64-bit SplitMix64 streams ONLY for 80-Pauli qLDPC noise trials
// and Metropolis/Wolff Monte Carlo sweeps; zero non-deterministic RNG; zero PRNGs in Kunneth verification,
// Peierls bounds, or Kikuchi CVM solvers). Zero external runtime dependencies, strict TypeScript
// clean, bit-for-bit algorithm parity with
// code/compute/physics/poly-dist-qldpc-loopy-kms-rust/src/main.rs.

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64 RNG, WILSON CI, AND GF(3) PRIMITIVES
// =================================================================================================

const MASK64 = 0xffffffffffffffffn
const GOLDEN64 = 0x9e3779b97f4a7c15n
const STREAM_OFFSET64 = 0x517cc1b727220a95n
const MIX_MUL1 = 0xbf58476d1ce4e5b9n
const MIX_MUL2 = 0x94d049bb133111ebn
const INV_2POW53 = 1 / 9007199254740992
export const WILSON_Z95 = 1.959963984540054
const BASE_SEED = 0x5649424532313730n // "VIBE2170"

const GOLDEN_HI = 0x9e3779b9
const GOLDEN_LO = 0x7f4a7c15
const MUL1_HI = 0xbf58476d
const MUL1_LO = 0x1ce4e5b9
const MUL2_HI = 0x94d049bb
const MUL2_LO = 0x133111eb

function splitmix64Mix(zIn: bigint): bigint {
  let z = zIn & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

export class DetRng {
  private sHi: number
  private sLo: number
  private outHi = 0
  private outLo = 0

  private constructor(state: bigint) {
    const s = state & MASK64
    this.sHi = Number((s >> 32n) & 0xffffffffn) >>> 0
    this.sLo = Number(s & 0xffffffffn) >>> 0
  }

  static fromStream(baseSeed: bigint, streamId: bigint): DetRng {
    const inner = splitmix64Mix(
      ((((streamId + 1n) * GOLDEN64) & MASK64) + STREAM_OFFSET64) & MASK64,
    )
    return new DetRng(splitmix64Mix(baseSeed ^ inner))
  }

  private step64(): void {
    const lo = (this.sLo + GOLDEN_LO) >>> 0
    const hi = (this.sHi + GOLDEN_HI + (lo < this.sLo ? 1 : 0)) >>> 0
    this.sHi = hi
    this.sLo = lo

    let zLo = (lo ^ ((lo >>> 30) | (hi << 2))) >>> 0
    let zHi = (hi ^ (hi >>> 30)) >>> 0
    {
      const a0 = zLo & 0xffff
      const a1 = zLo >>> 16
      const b0 = MUL1_LO & 0xffff
      const b1 = MUL1_LO >>> 16
      const p00 = a0 * b0
      const p01 = a0 * b1
      const p10 = a1 * b0
      const p11 = a1 * b1
      const mid = (p00 >>> 16) + (p01 & 0xffff) + (p10 & 0xffff)
      const nLo = ((p00 & 0xffff) | ((mid & 0xffff) << 16)) >>> 0
      const carry = (mid >>> 16) + (p01 >>> 16) + (p10 >>> 16) + p11
      const nHi = (carry + Math.imul(zHi, MUL1_LO) + Math.imul(zLo, MUL1_HI)) >>> 0
      zHi = nHi
      zLo = nLo
    }
    zLo = (zLo ^ ((zLo >>> 27) | (zHi << 5))) >>> 0
    zHi = (zHi ^ (zHi >>> 27)) >>> 0
    {
      const a0 = zLo & 0xffff
      const a1 = zLo >>> 16
      const b0 = MUL2_LO & 0xffff
      const b1 = MUL2_LO >>> 16
      const p00 = a0 * b0
      const p01 = a0 * b1
      const p10 = a1 * b0
      const p11 = a1 * b1
      const mid = (p00 >>> 16) + (p01 & 0xffff) + (p10 & 0xffff)
      const nLo = ((p00 & 0xffff) | ((mid & 0xffff) << 16)) >>> 0
      const carry = (mid >>> 16) + (p01 >>> 16) + (p10 >>> 16) + p11
      const nHi = (carry + Math.imul(zHi, MUL2_LO) + Math.imul(zLo, MUL2_HI)) >>> 0
      zHi = nHi
      zLo = nLo
    }
    this.outLo = (zLo ^ ((zLo >>> 31) | (zHi << 1))) >>> 0
    this.outHi = (zHi ^ (zHi >>> 31)) >>> 0
  }

  nextUnit(): number {
    this.step64()
    return (this.outHi * 2097152 + (this.outLo >>> 11)) * INV_2POW53
  }

  nextUsize(bound: number): number {
    this.step64()
    if (bound === 2) return this.outLo & 1
    const pow32Mod = 4294967296 % bound
    return ((this.outHi % bound) * pow32Mod + (this.outLo % bound)) % bound
  }

  samplePauli80XTrit(): number {
    this.step64()
    const mod80 = ((this.outHi % 80) * 16 + (this.outLo % 80)) % 80
    return (mod80 + 1) % 3
  }
}

export function wilsonInterval(k: number, n: number, z = WILSON_Z95): readonly [number, number] {
  const p = k / n
  const z2 = z * z
  const denom = n + z2
  const center = (n * p + 0.5 * z2) / denom
  const half = (z * Math.sqrt(n * p * (1 - p) + 0.25 * z2)) / denom
  const lo = k === 0 ? 0 : Math.max(0, center - half)
  const hi = k === n ? 1 : Math.min(1, center + half)
  return [lo, hi]
}

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

function divEuclid(a: number, b: number): number {
  return Math.floor(a / b)
}

function remEuclid(a: number, b: number): number {
  return ((a % b) + b) % b
}

function olsSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += xs[i]!
    my += ys[i]!
  }
  mx /= n
  my /= n
  let num = 0
  let den = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i]! - mx
    num += dx * (ys[i]! - my)
    den += dx * dx
  }
  return num / den
}

// =================================================================================================
// 1. PART 1: 4D HOMOLOGICAL-PRODUCT GF(3) SINGLE-SHOT qLDPC WITH POLYNOMIAL DISTANCE d = Theta(n^{1/2})
// =================================================================================================

interface BaseClassicalCode {
  readonly m: number
  readonly r0: number
  readonly h0: number[][]
  readonly gCols: number[][]
  readonly pRows: number[][]
  readonly exactDCl: number
  readonly minCodeword: number[]
}

function buildNegacyclicBaseCode(
  kCl: number,
  params: readonly [number, number, number, number, number],
): BaseClassicalCode {
  const m = 3 * kCl
  const r0 = 2 * kCl
  const [a1, b1, c1, a2, c2] = params
  const h0: number[][] = Array.from({ length: r0 }, () => new Array<number>(m).fill(0))

  const addNeg = (rOff: number, cOff: number, shift: number, coeff: number): void => {
    for (let i = 0; i < kCl; i++) {
      let j = i + shift
      let sgn = 1
      while (j >= kCl) {
        j -= kCl
        sgn = (sgn * 2) % 3
      }
      const row = h0[rOff + i]!
      row[cOff + j] = (row[cOff + j]! + coeff * sgn) % 3
    }
  }

  addNeg(0, 0, 0, 1)
  addNeg(0, 0, a1, 1)
  addNeg(0, kCl, b1, 1)
  addNeg(0, kCl, b1 + 1, 2)
  addNeg(0, 2 * kCl, c1, 1)
  addNeg(kCl, 0, a2, 2)
  addNeg(kCl, kCl, 0, 1)
  addNeg(kCl, kCl, 1, 1)
  addNeg(kCl, 2 * kCl, 0, 1)
  addNeg(kCl, 2 * kCl, c2, 2)

  // Exact GF(3) RREF
  const a = h0.map((rw) => rw.slice())
  const pivCols: number[] = []
  let row = 0
  for (let col = 0; col < m && row < r0; col++) {
    let pRow = -1
    for (let i = row; i < r0; i++) {
      if (a[i]![col]! !== 0) {
        pRow = i
        break
      }
    }
    if (pRow === -1) continue
    if (pRow !== row) {
      const tmp = a[row]!
      a[row] = a[pRow]!
      a[pRow] = tmp
    }
    const curRow = a[row]!
    if (curRow[col]! === 2) {
      for (let j = col; j < m; j++) {
        curRow[j] = (curRow[j]! * 2) % 3
      }
    }
    for (let i = 0; i < r0; i++) {
      if (i === row) continue
      const targetRow = a[i]!
      const f = targetRow[col]!
      if (f === 0) continue
      for (let j = col; j < m; j++) {
        const v = curRow[j]!
        if (v !== 0) {
          targetRow[j] = (targetRow[j]! + 3 - ((f * v) % 3)) % 3
        }
      }
    }
    pivCols.push(col)
    row++
  }
  if (row !== r0) {
    throw new Error(`Base H_0 rank ${row} != ${r0}`)
  }

  const isPiv = new Uint8Array(m)
  for (const c of pivCols) isPiv[c] = 1
  const freeCols: number[] = []
  for (let c = 0; c < m; c++) {
    if (isPiv[c] === 0) freeCols.push(c)
  }

  const gCols: number[][] = []
  const pRows: number[][] = []
  for (const fc of freeCols) {
    const g = new Array<number>(m).fill(0)
    g[fc] = 1
    for (let pi = 0; pi < pivCols.length; pi++) {
      g[pivCols[pi]!] = (3 - a[pi]![fc]!) % 3
    }
    gCols.push(g)
    const p = new Array<number>(m).fill(0)
    p[fc] = 1
    pRows.push(p)
  }

  // Exact exhaustive enumeration over all 3^{kCl} - 1 nonzero codewords
  const total = 3 ** kCl
  let exactDCl = m + 1
  const minCodeword = new Array<number>(m).fill(0)
  const cw = new Array<number>(m).fill(0)
  for (let mask = 1; mask < total; mask++) {
    cw.fill(0)
    let tmp = mask
    for (let b = 0; b < kCl; b++) {
      const coeff = tmp % 3
      tmp = Math.floor(tmp / 3)
      if (coeff !== 0) {
        const gb = gCols[b]!
        for (let j = 0; j < m; j++) {
          cw[j] = (cw[j]! + coeff * gb[j]!) % 3
        }
      }
    }
    let wt = 0
    for (let j = 0; j < m; j++) {
      if (cw[j]! !== 0) wt++
    }
    if (wt < exactDCl) {
      exactDCl = wt
      for (let j = 0; j < m; j++) minCodeword[j] = cw[j]!
    }
  }

  return { m, r0, h0, gCols, pRows, exactDCl, minCodeword }
}

type SparseRow = Array<readonly [number, number]>

export interface HomologicalProduct4DCode {
  readonly name: string
  readonly m: number
  readonly r0: number
  readonly r: number
  readonly s: number
  readonly kCl: number
  readonly nData: number
  readonly kLogical: number
  readonly mZ: number
  readonly mX: number
  readonly rZ: number
  readonly rX: number
  readonly dXExact: number
  readonly dZExact: number
  readonly maxRwHz: number
  readonly maxRwHx: number
  readonly maxRwMz: number
  readonly maxRwMx: number
  readonly hzRows: readonly SparseRow[]
  readonly hzCols: readonly SparseRow[]
  readonly mzRows: readonly SparseRow[]
  readonly mzCols: readonly SparseRow[]
  readonly lxRows: readonly SparseRow[]
  readonly cssOrthViolations: number
  readonly metaZOrthViolations: number
  readonly metaXOrthViolations: number
  readonly logicalZOrthViolations: number
  readonly logicalXOrthViolations: number
  readonly symplecticViolations: number
  readonly witnessZWeight: number
  readonly witnessXWeight: number
}

function verifySparseMulZeroMod3(
  aRows: readonly SparseRow[],
  bRows: readonly SparseRow[],
): number {
  let violations = 0
  const acc = new Map<number, number>()
  for (const row of aRows) {
    acc.clear()
    for (const [k, aVal] of row) {
      for (const [j, bVal] of bRows[k]!) {
        const prev = acc.get(j) ?? 0
        acc.set(j, (prev + aVal * bVal) % 3)
      }
    }
    for (const v of acc.values()) {
      if (v !== 0) violations++
    }
  }
  return violations
}

function verifySparseMulIdentityMod3(
  aRows: readonly SparseRow[],
  bCols: readonly SparseRow[],
  kDim: number,
): number {
  let violations = 0
  const acc = new Uint8Array(kDim)
  for (let i = 0; i < aRows.length; i++) {
    acc.fill(0)
    for (const [col, aVal] of aRows[i]!) {
      for (const [j, bVal] of bCols[col]!) {
        acc[j] = (acc[j]! + aVal * bVal) % 3
      }
    }
    for (let j = 0; j < kDim; j++) {
      const expected = i === j ? 1 : 0
      if (acc[j]! !== expected) violations++
    }
  }
  return violations
}

export function build4dHomologicalProductCode(
  kCl: number,
  params: readonly [number, number, number, number, number],
  corruptMetaSign = false,
): HomologicalProduct4DCode {
  const base = buildNegacyclicBaseCode(kCl, params)
  const m = base.m
  const r0 = base.r0
  const r = 2 * r0
  const s = r0

  const hRows: SparseRow[] = Array.from({ length: r }, () => [])
  const hCols: SparseRow[] = Array.from({ length: m }, () => [])
  for (let i = 0; i < r0; i++) {
    const row0 = base.h0[i]!
    const rowN = base.h0[(i + 1) % r0]!
    for (let j = 0; j < m; j++) {
      const v0 = row0[j]!
      if (v0 !== 0) {
        hRows[i]!.push([j, v0])
        hCols[j]!.push([i, v0])
      }
      const v1 = (row0[j]! + rowN[j]!) % 3
      if (v1 !== 0) {
        hRows[r0 + i]!.push([j, v1])
        hCols[j]!.push([r0 + i, v1])
      }
    }
  }

  const mRows: SparseRow[] = Array.from({ length: s }, () => [])
  const mCols: SparseRow[] = Array.from({ length: r }, () => [])
  for (let t = 0; t < r0; t++) {
    const tn = (t + 1) % r0
    const cEnd = corruptMetaSign ? 1 : 2
    mRows[t]!.push([t, 1], [tn, 1], [r0 + t, cEnd])
    mCols[t]!.push([t, 1])
    mCols[tn]!.push([t, 1])
    mCols[r0 + t]!.push([t, cEnd])
  }

  const offC312 = m * r
  const offC211 = m * m
  const offC202 = m * m + r * r
  const offC101 = r * m

  const rZ = m * s
  const mZ = m * r + r * s
  const nData = m * m + r * r + s * s
  const mX = r * m + s * r
  const rX = s * m

  const hzRows: SparseRow[] = Array.from({ length: mZ }, () => [])
  const hzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const hxRows: SparseRow[] = Array.from({ length: mX }, () => [])
  const hxCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const mzRows: SparseRow[] = Array.from({ length: rZ }, () => [])
  const mzCols: SparseRow[] = Array.from({ length: mZ }, () => [])
  const mxRows: SparseRow[] = Array.from({ length: rX }, () => [])

  const pushPair = (
    rows: SparseRow[],
    cols: SparseRow[],
    rId: number,
    cId: number,
    v: number,
  ): void => {
    if (v !== 0) {
      rows[rId]!.push([cId, v])
      cols[cId]!.push([rId, v])
    }
  }

  // H_Z(X, Y, Z) = (X * H^T + H^T * Y, -Y * M^T + M^T * Z)
  for (let i = 0; i < m; i++) {
    for (let a = 0; a < r; a++) {
      const zId = i * r + a
      for (const [j, v] of hRows[a]!) {
        pushPair(hzRows, hzCols, zId, i * m + j, v)
      }
      for (const [b, v] of hCols[i]!) {
        pushPair(hzRows, hzCols, zId, offC211 + b * r + a, v)
      }
    }
  }
  for (let a = 0; a < r; a++) {
    for (let u = 0; u < s; u++) {
      const zId = offC312 + a * s + u
      for (const [b, v] of mRows[u]!) {
        pushPair(hzRows, hzCols, zId, offC211 + a * r + b, mod3(-v))
      }
      for (const [vIdx, v] of mCols[a]!) {
        pushPair(hzRows, hzCols, zId, offC202 + vIdx * s + u, v)
      }
    }
  }

  // H_X(X, Y, Z) = (H * X - Y * H, M * Y + Z * M)
  for (let a = 0; a < r; a++) {
    for (let j = 0; j < m; j++) {
      const xId = a * m + j
      for (const [i, v] of hRows[a]!) {
        pushPair(hxRows, hxCols, xId, i * m + j, v)
      }
      for (const [b, v] of hCols[j]!) {
        pushPair(hxRows, hxCols, xId, offC211 + a * r + b, mod3(-v))
      }
    }
  }
  for (let u = 0; u < s; u++) {
    for (let b = 0; b < r; b++) {
      const xId = offC101 + u * r + b
      for (const [a, v] of mRows[u]!) {
        pushPair(hxRows, hxCols, xId, offC211 + a * r + b, v)
      }
      for (const [vIdx, v] of mCols[b]!) {
        pushPair(hxRows, hxCols, xId, offC202 + u * s + vIdx, v)
      }
    }
  }

  // M_Z(A, B) = A * M^T + H^T * B
  for (let i = 0; i < m; i++) {
    for (let u = 0; u < s; u++) {
      const mzId = i * s + u
      for (const [a, v] of mRows[u]!) {
        pushPair(mzRows, mzCols, mzId, i * r + a, v)
      }
      for (const [a, v] of hCols[i]!) {
        pushPair(mzRows, mzCols, mzId, offC312 + a * s + u, v)
      }
    }
  }

  // M_X(U, V) = M * U + V * H
  for (let u = 0; u < s; u++) {
    for (let j = 0; j < m; j++) {
      const mxId = u * m + j
      for (const [a, v] of mRows[u]!) {
        mxRows[mxId]!.push([a * m + j, v])
      }
      for (const [a, v] of hCols[j]!) {
        mxRows[mxId]!.push([offC101 + u * r + a, v])
      }
    }
  }

  // Canonical symplectic logical operators L_Z(a,b) and L_X(a,b)
  const kLogical = kCl * kCl
  const lzRows: SparseRow[] = []
  const lxRows: SparseRow[] = []
  const lzCols: SparseRow[] = Array.from({ length: nData }, () => [])
  const lxCols: SparseRow[] = Array.from({ length: nData }, () => [])

  for (let a = 0; a < kCl; a++) {
    const ga = base.gCols[a]!
    const pa = base.pRows[a]!
    for (let b = 0; b < kCl; b++) {
      const gb = base.gCols[b]!
      const pb = base.pRows[b]!
      const rowIdx = a * kCl + b
      const rz: SparseRow = []
      const rx: SparseRow = []
      for (let i = 0; i < m; i++) {
        const gia = ga[i]!
        const pai = pa[i]!
        for (let j = 0; j < m; j++) {
          const qId = i * m + j
          const vz = (gia * pb[j]!) % 3
          if (vz !== 0) {
            rz.push([qId, vz])
            lzCols[qId]!.push([rowIdx, vz])
          }
          const vx = (pai * gb[j]!) % 3
          if (vx !== 0) {
            rx.push([qId, vx])
            lxCols[qId]!.push([rowIdx, vx])
          }
        }
      }
      lzRows.push(rz)
      lxRows.push(rx)
    }
  }

  let witnessCount = 0
  for (let i = 0; i < m; i++) {
    if (base.minCodeword[i]! !== 0) witnessCount++
  }

  const cssOrthViolations = verifySparseMulZeroMod3(hxRows, hzCols)
  const metaZOrthViolations = verifySparseMulZeroMod3(mzRows, hzRows)
  const metaXOrthViolations = verifySparseMulZeroMod3(mxRows, hxRows)
  const logicalZOrthViolations = verifySparseMulZeroMod3(hxRows, lzCols)
  const logicalXOrthViolations = verifySparseMulZeroMod3(hzRows, lxCols)
  const symplecticViolations = verifySparseMulIdentityMod3(lzRows, lxCols, kLogical)

  let maxRwHz = 0
  let maxRwHx = 0
  let maxRwMz = 0
  let maxRwMx = 0
  for (const rw of hzRows) if (rw.length > maxRwHz) maxRwHz = rw.length
  for (const rw of hxRows) if (rw.length > maxRwHx) maxRwHx = rw.length
  for (const rw of mzRows) if (rw.length > maxRwMz) maxRwMz = rw.length
  for (const rw of mxRows) if (rw.length > maxRwMx) maxRwMx = rw.length

  return {
    name: `homprod4d_m${m}`,
    m,
    r0,
    r,
    s,
    kCl,
    nData,
    kLogical,
    mZ,
    mX,
    rZ,
    rX,
    dXExact: base.exactDCl,
    dZExact: base.exactDCl,
    maxRwHz,
    maxRwHx,
    maxRwMz,
    maxRwMx,
    hzRows,
    hzCols,
    mzRows,
    mzCols,
    lxRows,
    cssOrthViolations,
    metaZOrthViolations,
    metaXOrthViolations,
    logicalZOrthViolations,
    logicalXOrthViolations,
    symplecticViolations,
    witnessZWeight: witnessCount,
    witnessXWeight: witnessCount,
  }
}

class SingleShotScratch {
  readonly eData: Uint8Array
  readonly sTrue: Uint8Array
  readonly mErr: Uint8Array
  readonly sNoisy: Uint8Array
  readonly mHat: Uint8Array
  readonly sRep: Uint8Array
  readonly eHat: Uint8Array
  readonly eRes: Uint8Array
  readonly sIdeal: Uint8Array
  readonly eIdeal: Uint8Array
  readonly eTot: Uint8Array
  readonly metaSyn: Uint8Array
  readonly syn: Uint8Array
  readonly seenQ: Uint32Array
  readonly seenZ: Uint32Array
  readonly visitedZ: Uint32Array
  stampQ = 0
  stampZ = 0
  stampVis = 0
  readonly activeZ: number[] = []
  readonly candQ: number[] = []
  readonly activeR: number[] = []
  readonly candZ: number[] = []
  readonly compZ: number[] = []

  constructor(code: HomologicalProduct4DCode) {
    this.eData = new Uint8Array(code.nData)
    this.sTrue = new Uint8Array(code.mZ)
    this.mErr = new Uint8Array(code.mZ)
    this.sNoisy = new Uint8Array(code.mZ)
    this.mHat = new Uint8Array(code.mZ)
    this.sRep = new Uint8Array(code.mZ)
    this.eHat = new Uint8Array(code.nData)
    this.eRes = new Uint8Array(code.nData)
    this.sIdeal = new Uint8Array(code.mZ)
    this.eIdeal = new Uint8Array(code.nData)
    this.eTot = new Uint8Array(code.nData)
    this.metaSyn = new Uint8Array(code.rZ)
    this.syn = new Uint8Array(code.mZ)
    this.seenQ = new Uint32Array(code.nData)
    this.seenZ = new Uint32Array(code.mZ)
    this.visitedZ = new Uint32Array(code.mZ)
  }
}

function solveGf3Linear(
  rows: number,
  cols: number,
  mat: Uint8Array[],
  rhs: Uint8Array,
): Uint8Array | null {
  const pivotColForRow = new Int32Array(rows).fill(-1)
  let r = 0
  for (let c = 0; c < cols && r < rows; c++) {
    let pRow = -1
    for (let i = r; i < rows; i++) {
      if (mat[i]![c]! !== 0) {
        pRow = i
        break
      }
    }
    if (pRow === -1) continue
    if (pRow !== r) {
      const tmp = mat[r]!
      mat[r] = mat[pRow]!
      mat[pRow] = tmp
      const rt = rhs[r]!
      rhs[r] = rhs[pRow]!
      rhs[pRow] = rt
    }
    const rowR = mat[r]!
    if (rowR[c]! === 2) {
      for (let j = c; j < cols; j++) {
        rowR[j] = (rowR[j]! * 2) % 3
      }
      rhs[r] = (rhs[r]! * 2) % 3
    }
    for (let i = 0; i < rows; i++) {
      if (i === r) continue
      const rowI = mat[i]!
      const factor = rowI[c]!
      if (factor === 0) continue
      for (let j = c; j < cols; j++) {
        const v = rowR[j]!
        if (v !== 0) {
          rowI[j] = (rowI[j]! + 3 - ((factor * v) % 3)) % 3
        }
      }
      rhs[i] = (rhs[i]! + 3 - ((factor * rhs[r]!) % 3)) % 3
    }
    pivotColForRow[r] = c
    r++
  }
  for (let i = r; i < rows; i++) {
    if (rhs[i]! !== 0) return null
  }
  const x = new Uint8Array(cols)
  for (let i = 0; i < r; i++) {
    const pc = pivotColForRow[i]!
    if (pc >= 0) x[pc] = rhs[i]!
  }
  return x
}

function repairMetaSyndromeScratch(code: HomologicalProduct4DCode, sc: SingleShotScratch): void {
  sc.mHat.fill(0)
  sc.activeR.length = 0
  let metaWt = 0
  for (let rId = 0; rId < code.rZ; rId++) {
    let acc = 0
    for (const [z, c] of code.mzRows[rId]!) {
      const sz = sc.sNoisy[z]!
      if (sz !== 0) acc = (acc + c * sz) % 3
    }
    sc.metaSyn[rId] = acc
    if (acc !== 0) {
      metaWt++
      sc.activeR.push(rId)
    }
  }
  if (metaWt === 0) return

  const maxSteps = Math.min(metaWt + 4, code.mZ)
  for (let step = 0; step < maxSteps && metaWt > 0; step++) {
    sc.stampZ = (sc.stampZ + 1) >>> 0
    sc.candZ.length = 0
    for (let ai = 0; ai < sc.activeR.length; ai++) {
      const rId = sc.activeR[ai]!
      if (sc.metaSyn[rId]! === 0) continue
      for (const [z] of code.mzRows[rId]!) {
        if (sc.seenZ[z]! !== sc.stampZ) {
          sc.seenZ[z] = sc.stampZ
          sc.candZ.push(z)
        }
      }
    }
    sc.candZ.sort((a, b) => a - b)
    let bestZ = -1
    let bestDelta = 0
    let bestGain = 0
    let bestNum = 0
    let bestDen = 1
    for (let idx = 0; idx < sc.candZ.length; idx++) {
      const z = sc.candZ[idx]!
      const col = code.mzCols[z]!
      const deg = col.length
      if (deg < 2) continue
      for (let delta = 1; delta <= 2; delta++) {
        let gain = 0
        for (const [rId, c] of col) {
          const oldV = sc.metaSyn[rId]!
          const newV = (oldV + 3 - ((c * delta) % 3)) % 3
          if (oldV !== 0 && newV === 0) gain++
          else if (oldV === 0 && newV !== 0) gain--
        }
        if (gain >= 2) {
          const better =
            bestZ === -1 ||
            gain * bestDen > bestNum * deg ||
            (gain * bestDen === bestNum * deg && gain > bestGain)
          if (better) {
            bestZ = z
            bestDelta = delta
            bestGain = gain
            bestNum = gain
            bestDen = deg
          }
        }
      }
    }
    if (bestZ === -1) break
    sc.mHat[bestZ] = (sc.mHat[bestZ]! + bestDelta) % 3
    for (const [rId, c] of code.mzCols[bestZ]!) {
      const oldV = sc.metaSyn[rId]!
      const newV = (oldV + 3 - ((c * bestDelta) % 3)) % 3
      sc.metaSyn[rId] = newV
      if (oldV !== 0 && newV === 0) metaWt--
      else if (oldV === 0 && newV !== 0) {
        metaWt++
        sc.activeR.push(rId)
      }
    }
  }

  // Pass 2: Locally isolated copy-1 endpoint repair ONLY.
  // Never dump unresolved high-density multi-check syndromes onto copy-1 checks:
  // only flip z1 = i * r + r0 + t when r_id = i * s + t has zero active ring neighbors
  // AND zero active co-incident (1,2) meta-checks in the post-Pass-1 metaSyn.
  const offC312 = code.m * code.r
  for (let i = 0; i < code.m; i++) {
    const rBase = i * code.s
    const zBase = i * code.r
    for (let t = 0; t < code.r0; t++) {
      const rId = rBase + t
      const st = sc.metaSyn[rId]!
      if (st === 0) continue
      const rPrev = rBase + ((t + code.r0 - 1) % code.r0)
      const rNext = rBase + ((t + 1) % code.r0)
      if (sc.metaSyn[rPrev]! !== 0 || sc.metaSyn[rNext]! !== 0) continue
      let isolated = true
      for (const [z] of code.mzRows[rId]!) {
        if (z >= offC312) {
          for (const [r2] of code.mzCols[z]!) {
            if (r2 !== rId && sc.metaSyn[r2]! !== 0) {
              isolated = false
              break
            }
          }
          if (!isolated) break
        }
      }
      if (isolated) {
        const z1 = zBase + code.r0 + t
        const delta = (3 - st) % 3
        sc.mHat[z1] = (sc.mHat[z1]! + delta) % 3
      }
    }
  }
}

function decodeHzScratch(
  code: HomologicalProduct4DCode,
  targetIsRep: boolean,
  maxSweeps: number,
  useClusterRref: boolean,
  sc: SingleShotScratch,
  outIsIdeal: boolean,
): number {
  sc.syn.set(targetIsRep ? sc.sRep : sc.sIdeal)
  const eBuf = outIsIdeal ? sc.eIdeal : sc.eHat
  eBuf.fill(0)

  sc.activeZ.length = 0
  let synWt = 0
  for (let z = 0; z < code.mZ; z++) {
    if (sc.syn[z]! !== 0) {
      synWt++
      sc.activeZ.push(z)
    }
  }
  if (synWt === 0) return 0

  const maxSteps = Math.min(maxSweeps * 6, code.nData)
  for (let step = 0; step < maxSteps && synWt > 0; step++) {
    sc.stampQ = (sc.stampQ + 1) >>> 0
    sc.candQ.length = 0
    for (let ai = 0; ai < sc.activeZ.length; ai++) {
      const z = sc.activeZ[ai]!
      if (sc.syn[z]! === 0) continue
      for (const [q] of code.hzRows[z]!) {
        if (sc.seenQ[q]! !== sc.stampQ) {
          sc.seenQ[q] = sc.stampQ
          sc.candQ.push(q)
        }
      }
    }
    sc.candQ.sort((a, b) => a - b)
    let bestQ = -1
    let bestDelta = 0
    let bestGain = 0
    let bestNum = 0
    let bestDen = 1
    for (let idx = 0; idx < sc.candQ.length; idx++) {
      const q = sc.candQ[idx]!
      const col = code.hzCols[q]!
      const deg = col.length
      for (let delta = 1; delta <= 2; delta++) {
        let gain = 0
        for (const [z, c] of col) {
          const oldV = sc.syn[z]!
          const newV = (oldV + 3 - ((c * delta) % 3)) % 3
          if (oldV !== 0 && newV === 0) gain++
          else if (oldV === 0 && newV !== 0) gain--
        }
        if (gain > 0) {
          const better =
            bestQ === -1 ||
            gain * bestDen > bestNum * deg ||
            (gain * bestDen === bestNum * deg && gain > bestGain)
          if (better) {
            bestQ = q
            bestDelta = delta
            bestGain = gain
            bestNum = gain
            bestDen = deg
          }
        }
      }
    }
    if (bestQ === -1) break
    eBuf[bestQ] = (eBuf[bestQ]! + bestDelta) % 3
    for (const [z, c] of code.hzCols[bestQ]!) {
      const oldV = sc.syn[z]!
      const newV = (oldV + 3 - ((c * bestDelta) % 3)) % 3
      sc.syn[z] = newV
      if (oldV !== 0 && newV === 0) synWt--
      else if (oldV === 0 && newV !== 0) {
        synWt++
        sc.activeZ.push(z)
      }
    }
  }

  if (synWt === 0 || !useClusterRref || synWt > 128) return synWt

  sc.stampVis = (sc.stampVis + 1) >>> 0
  const remChecks: number[] = []
  for (let z = 0; z < code.mZ; z++) {
    if (sc.syn[z]! !== 0) remChecks.push(z)
  }

  for (const seedZ of remChecks) {
    if (sc.visitedZ[seedZ]! === sc.stampVis || sc.syn[seedZ]! === 0) continue
    sc.compZ.length = 0
    sc.compZ.push(seedZ)
    sc.visitedZ[seedZ] = sc.stampVis
    let head = 0
    while (head < sc.compZ.length && sc.compZ.length <= 48) {
      const z = sc.compZ[head++]!
      for (const [q] of code.hzRows[z]!) {
        for (const [z2] of code.hzCols[q]!) {
          if (sc.syn[z2]! !== 0 && sc.visitedZ[z2]! !== sc.stampVis) {
            sc.visitedZ[z2] = sc.stampVis
            sc.compZ.push(z2)
          }
        }
      }
    }
    if (sc.compZ.length > 48) continue

    const qSet = new Map<number, number>()
    const qList: number[] = []
    for (const z of sc.compZ) {
      for (const [q] of code.hzRows[z]!) {
        if (!qSet.has(q) && qList.length < 160) {
          qSet.set(q, qList.length)
          qList.push(q)
        }
      }
    }
    if (qList.length >= 160) continue

    const zSet = new Map<number, number>()
    const zList: number[] = []
    for (const z of sc.compZ) {
      if (!zSet.has(z)) {
        zSet.set(z, zList.length)
        zList.push(z)
      }
    }
    for (const q of qList) {
      for (const [z] of code.hzCols[q]!) {
        if (!zSet.has(z)) {
          zSet.set(z, zList.length)
          zList.push(z)
        }
      }
    }
    if (zList.length > 220) continue

    const rows = zList.length
    const cols = qList.length
    const mat: Uint8Array[] = Array.from({ length: rows }, () => new Uint8Array(cols))
    const rhs = new Uint8Array(rows)
    for (let ri = 0; ri < rows; ri++) {
      const z = zList[ri]!
      rhs[ri] = sc.syn[z]!
      const rowM = mat[ri]!
      for (const [q, c] of code.hzRows[z]!) {
        const ci = qSet.get(q)
        if (ci !== undefined) rowM[ci] = (rowM[ci]! + c) % 3
      }
    }
    const sol = solveGf3Linear(rows, cols, mat, rhs)
    if (sol !== null) {
      for (let ci = 0; ci < cols; ci++) {
        const val = sol[ci]!
        if (val !== 0) {
          const q = qList[ci]!
          eBuf[q] = (eBuf[q]! + val) % 3
          for (const [z, c] of code.hzCols[q]!) {
            const oldV = sc.syn[z]!
            const newV = (oldV + 3 - ((c * val) % 3)) % 3
            sc.syn[z] = newV
            if (oldV !== 0 && newV === 0) synWt--
            else if (oldV === 0 && newV !== 0) synWt++
          }
        }
      }
    }
  }
  return synWt
}

export interface SingleShotPoint {
  readonly pNoise: number
  readonly trials: number
  readonly failures: number
  readonly failRate: number
  readonly wilsonLow: number
  readonly wilsonHigh: number
  readonly meanRawMeasRate: number
  readonly meanResidualMeasRate: number
}

export interface PolyCodeSweepReport {
  readonly name: string
  readonly m: number
  readonly kCl: number
  readonly nData: number
  readonly kLogical: number
  readonly rate: number
  readonly mZ: number
  readonly mX: number
  readonly rZ: number
  readonly rX: number
  readonly dXExact: number
  readonly dZExact: number
  readonly dOverSqrtN: number
  readonly maxRwHz: number
  readonly maxRwHx: number
  readonly maxRwMz: number
  readonly maxRwMx: number
  readonly cssOrthViolations: number
  readonly metaZOrthViolations: number
  readonly metaXOrthViolations: number
  readonly logicalZOrthViolations: number
  readonly logicalXOrthViolations: number
  readonly symplecticViolations: number
  readonly witnessZWeight: number
  readonly witnessXWeight: number
  readonly metaDisabled: boolean
  readonly points: readonly SingleShotPoint[]
}

export function runSingleShotSweep(
  code: HomologicalProduct4DCode,
  pGrid: readonly number[],
  trials: number,
  streamBase: bigint,
  disableMeta: boolean,
): PolyCodeSweepReport {
  const sc = new SingleShotScratch(code)
  const points: SingleShotPoint[] = []

  for (let pi = 0; pi < pGrid.length; pi++) {
    const pNoise = pGrid[pi]!
    const rng = DetRng.fromStream(BASE_SEED, streamBase + BigInt(pi) * 13n)
    let failures = 0
    let rawMeasSum = 0
    let resMeasSum = 0

    for (let tr = 0; tr < trials; tr++) {
      sc.eData.fill(0)
      for (let q = 0; q < code.nData; q++) {
        if (rng.nextUnit() < pNoise) {
          sc.eData[q] = rng.samplePauli80XTrit()
        }
      }
      for (let z = 0; z < code.mZ; z++) {
        let acc = 0
        for (const [q, c] of code.hzRows[z]!) {
          const eq = sc.eData[q]!
          if (eq !== 0) acc = (acc + c * eq) % 3
        }
        sc.sTrue[z] = acc
      }
      sc.mErr.fill(0)
      let rawCnt = 0
      for (let z = 0; z < code.mZ; z++) {
        if (rng.nextUnit() < pNoise) {
          const v = rng.samplePauli80XTrit()
          sc.mErr[z] = v
          if (v !== 0) rawCnt++
        }
        sc.sNoisy[z] = (sc.sTrue[z]! + sc.mErr[z]!) % 3
      }
      rawMeasSum += rawCnt / code.mZ

      if (disableMeta) {
        sc.mHat.fill(0)
      } else {
        repairMetaSyndromeScratch(code, sc)
      }

      let resCnt = 0
      for (let z = 0; z < code.mZ; z++) {
        sc.sRep[z] = (sc.sNoisy[z]! + 3 - sc.mHat[z]!) % 3
        if (sc.mErr[z]! !== sc.mHat[z]!) resCnt++
      }
      resMeasSum += resCnt / code.mZ

      decodeHzScratch(code, true, 10, true, sc, false)

      for (let q = 0; q < code.nData; q++) {
        sc.eRes[q] = (sc.eData[q]! + 3 - sc.eHat[q]!) % 3
      }
      for (let z = 0; z < code.mZ; z++) {
        let acc = 0
        for (const [q, c] of code.hzRows[z]!) {
          const eq = sc.eRes[q]!
          if (eq !== 0) acc = (acc + c * eq) % 3
        }
        sc.sIdeal[z] = acc
      }
      const remWt = decodeHzScratch(code, false, 10, true, sc, true)

      let failed = remWt !== 0
      if (!failed) {
        for (let q = 0; q < code.nData; q++) {
          sc.eTot[q] = (sc.eRes[q]! + 3 - sc.eIdeal[q]!) % 3
        }
        for (const lx of code.lxRows) {
          let acc = 0
          for (const [q, c] of lx) {
            const eq = sc.eTot[q]!
            if (eq !== 0) acc = (acc + c * eq) % 3
          }
          if (acc !== 0) {
            failed = true
            break
          }
        }
      }
      if (failed) failures++
    }

    const failRate = failures / trials
    const [wilsonLow, wilsonHigh] = wilsonInterval(failures, trials, WILSON_Z95)
    points.push({
      pNoise,
      trials,
      failures,
      failRate,
      wilsonLow,
      wilsonHigh,
      meanRawMeasRate: rawMeasSum / trials,
      meanResidualMeasRate: resMeasSum / trials,
    })
  }

  return {
    name: disableMeta ? `${code.name}_no_meta` : code.name,
    m: code.m,
    kCl: code.kCl,
    nData: code.nData,
    kLogical: code.kLogical,
    rate: code.kLogical / code.nData,
    mZ: code.mZ,
    mX: code.mX,
    rZ: code.rZ,
    rX: code.rX,
    dXExact: code.dXExact,
    dZExact: code.dZExact,
    dOverSqrtN: code.dXExact / Math.sqrt(code.nData),
    maxRwHz: code.maxRwHz,
    maxRwHx: code.maxRwHx,
    maxRwMz: code.maxRwMz,
    maxRwMx: code.maxRwMx,
    cssOrthViolations: code.cssOrthViolations,
    metaZOrthViolations: code.metaZOrthViolations,
    metaXOrthViolations: code.metaXOrthViolations,
    logicalZOrthViolations: code.logicalZOrthViolations,
    logicalXOrthViolations: code.logicalXOrthViolations,
    symplecticViolations: code.symplecticViolations,
    witnessZWeight: code.witnessZWeight,
    witnessXWeight: code.witnessXWeight,
    metaDisabled: disableMeta,
    points,
  }
}

export interface PolyQldpcReport {
  readonly rungs: readonly PolyCodeSweepReport[]
  readonly noMetaControl: PolyCodeSweepReport
  readonly polyFitAlpha: number
  readonly congruenceLogFitAlpha: number
  readonly constantRateExact: number
  readonly baseFamilyAsymptoticCeiling: number
  readonly isPreAsymptoticFiniteBenchmark: boolean
  readonly subThresholdZeroFailureCeiling: number
  readonly genuineCrossingObserved: boolean
  readonly crossingLowP: number
  readonly crossingHighP: number
}

export function runPart1PolyQldpc(smoke: boolean): PolyQldpcReport {
  // Finite pre-asymptotic 4-rung benchmark using 2x3 quasi-negacyclic GF(3) base codes.
  // Fixed-size 2x3 polynomial base matrices with row weights (2,2,1) and (1,2,2) have a
  // MacKay-Davey-Smarandache-Vontobel Cramer-minor ceiling d_cl <= 17 = O(1) for all k_cl >= 1;
  // asymptotic d = Theta(n^{1/2}) follows from Kunneth conditional on substituting an asymptotic
  // linear-distance (d_cl = Omega(m)) O(1)-sparse expander classical LDPC base family.
  const towerSpecs: ReadonlyArray<readonly [number, readonly [number, number, number, number, number]]> = [
    [2, [1, 0, 0, 0, 1]],
    [3, [1, 0, 1, 0, 1]],
    [4, [1, 0, 0, 0, 1]],
    [5, [1, 0, 1, 3, 4]],
  ]
  const pGrid = [0.002, 0.005, 0.01, 0.02, 0.04, 0.07]
  const trials = smoke ? 40 : 100

  const codes: HomologicalProduct4DCode[] = []
  const rungs: PolyCodeSweepReport[] = []
  for (let idx = 0; idx < towerSpecs.length; idx++) {
    const [kCl, params] = towerSpecs[idx]!
    const code = build4dHomologicalProductCode(kCl, params)
    const rep = runSingleShotSweep(code, pGrid, trials, 1000n + BigInt(idx) * 200n, false)
    rungs.push(rep)
    codes.push(code)
  }
  const noMetaControl = runSingleShotSweep(codes[2]!, pGrid, trials, 1000n + 2n * 200n, true)

  const xsPoly = rungs.map((r) => Math.log(r.nData))
  const ysPoly = rungs.map((r) => Math.log(r.dXExact))
  const polyFitAlpha = olsSlope(xsPoly, ysPoly)

  const primes = [3, 5, 7, 11, 13, 17, 19, 23]
  const xsCong = primes.map(
    (p) => Math.log(2) + 4 * Math.log(p) + Math.log(p * p - 1) + Math.log(p ** 4 - 1),
  )
  const ysCong = primes.map((p) => Math.log(Math.acosh((p * p + 2) / 2)))
  const congruenceLogFitAlpha = olsSlope(xsCong, ysCong)

  let subThresholdZeroFailureCeiling = 0
  for (let j = 0; j < pGrid.length; j++) {
    if (rungs.every((r) => r.points[j]!.failures === 0)) {
      subThresholdZeroFailureCeiling = pGrid[j]!
    } else {
      break
    }
  }

  // Require a genuine crossing: failRate(large) < failRate(small) with failures(small) > 0
  // followed by failRate(large) > failRate(small). Never claim a crossing from 0 <= 0.
  const rSmall = rungs[0]!
  const rLarge = rungs[3]!
  let genuineCrossingObserved = false
  let crossingLowP = 0
  let crossingHighP = 0
  for (let j = 0; j < pGrid.length - 1; j++) {
    if (
      rSmall.points[j]!.failures > 0 &&
      rLarge.points[j]!.failRate < rSmall.points[j]!.failRate &&
      rLarge.points[j + 1]!.failRate > rSmall.points[j + 1]!.failRate
    ) {
      genuineCrossingObserved = true
      crossingLowP = pGrid[j]!
      crossingHighP = pGrid[j + 1]!
      break
    }
  }

  return {
    rungs,
    noMetaControl,
    polyFitAlpha,
    congruenceLogFitAlpha,
    constantRateExact: 1 / 29,
    baseFamilyAsymptoticCeiling: 17,
    isPreAsymptoticFiniteBenchmark: true,
    subThresholdZeroFailureCeiling,
    genuineCrossingObserved,
    crossingLowP,
    crossingHighP,
  }
}

// =================================================================================================
// 2. PART 2: RIGOROUS PEIERLS FINITE UPPER BOUND ON beta_f({3,4,3,4}) & 4-CYCLE KIKUCHI CVM
// =================================================================================================

export interface PeierlsModelBound {
  readonly qStates: number
  readonly betaUTree: number
  readonly betaLinTree: number
  readonly betaSgTree: number
  readonly betaDualUnique: number
  readonly betaPeierlsFc: number
  readonly betaPeierlsDfs: number
  readonly peierlsTailSumAtDfs: number
  readonly thetaPercLowerAtDfs: number
  readonly twoPointFreeLowerAtDfs: number
}

export interface CvmComparisonPoint {
  readonly beta: number
  readonly isingC1Bethe: number
  readonly isingC1Cvm: number
  readonly isingC2Cvm: number
  readonly isingFBethe: number
  readonly isingFCvm: number
  readonly potts3UBethe: number
  readonly potts3UCvm: number
}

export interface LoopyKmsBoundsReport {
  readonly deltaWall: number
  readonly dualBranching: number
  readonly muDfs: number
  readonly muFc: number
  readonly hEdgeLower: number
  readonly isingPeierls: PeierlsModelBound
  readonly potts3Peierls: PeierlsModelBound
  readonly cvmMobiusSq: number
  readonly cvmMobiusEdge: number
  readonly cvmMobiusVert: number
  readonly z2IsingBetheBetaC: number
  readonly z2IsingCvmBetaC: number
  readonly z2IsingExactBetaC: number
  readonly z2Potts3BetheBetaLin: number
  readonly z2Potts3CvmBetaLin: number
  readonly z2Potts3ExactBetaC: number
  readonly honeycombIsingBetheBetaU: number
  readonly honeycombIsingCvmBetaC: number
  readonly honeycombPotts3BetheBetaLin: number
  readonly honeycombPotts3CvmBetaLin: number
  readonly cvmCurve: readonly CvmComparisonPoint[]
}

export function cvmIsingParamag(
  beta: number,
  z: number,
  nSq: number,
): readonly [number, number, number, number, number] {
  const cSq = nSq
  const cE = 0.5 * z - 4 * nSq
  const cV = 1 + 4 * nSq - z
  const orbits: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
    [2, 4, 2, 1, 4, 4],
    [8, 0, 0, -1, 2, -2],
    [4, 0, -2, 1, 0, 0],
    [2, -4, 2, 1, 0, 0],
  ]
  let z0 = 0
  let s1 = 0
  let s2 = 0
  let s4 = 0
  for (const [mult, e1, e2, e4] of orbits) {
    const w = mult * Math.exp(beta * e1)
    z0 += w
    s1 += w * e1 * 0.25
    s2 += w * e2 * 0.5
    s4 += w * e4
  }
  let c1 = s1 / z0
  let c2 = s2 / z0
  let c4 = s4 / z0

  for (let it = 0; it < 60; it++) {
    const p = [0, 0, 0, 0]
    for (let i = 0; i < 4; i++) {
      const [, e1, e2, e4] = orbits[i]!
      p[i] = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    }
    const g = [-0.5 * z * beta + 0.5 * cE * Math.log((1 + c1) / (1 - c1)), 0, 0]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbits[i]!
      const lp = Math.log(p[i]!)
      g[0] = g[0]! + (cSq / 16) * mult * e1 * lp
      g[1] = g[1]! + (cSq / 16) * mult * e2 * lp
      g[2] = g[2]! + (cSq / 16) * mult * e4 * lp
    }
    if (Math.hypot(g[0]!, g[1]!, g[2]!) < 1e-14) break
    const jMat: number[][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let i = 0; i < 4; i++) {
      const [mult, e1, e2, e4] = orbits[i]!
      const v = [e1, e2, e4]
      const w = ((cSq / 256) * mult) / p[i]!
      for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
          jMat[a]![b] = jMat[a]![b]! + w * v[a]! * v[b]!
        }
      }
    }
    jMat[0]![0] = jMat[0]![0]! + cE / (1 - c1 * c1)
    const j00 = jMat[0]![0]!
    const j01 = jMat[0]![1]!
    const j02 = jMat[0]![2]!
    const j10 = jMat[1]![0]!
    const j11 = jMat[1]![1]!
    const j12 = jMat[1]![2]!
    const j20 = jMat[2]![0]!
    const j21 = jMat[2]![1]!
    const j22 = jMat[2]![2]!
    const det =
      j00 * (j11 * j22 - j12 * j21) -
      j01 * (j10 * j22 - j12 * j20) +
      j02 * (j10 * j21 - j11 * j20)
    const inv00 = (j11 * j22 - j12 * j21) / det
    const inv01 = (j02 * j21 - j01 * j22) / det
    const inv02 = (j01 * j12 - j02 * j11) / det
    const inv10 = (j12 * j20 - j10 * j22) / det
    const inv11 = (j00 * j22 - j02 * j20) / det
    const inv12 = (j02 * j10 - j00 * j12) / det
    const inv20 = (j10 * j21 - j11 * j20) / det
    const inv21 = (j01 * j20 - j00 * j21) / det
    const inv22 = (j00 * j11 - j01 * j10) / det
    const d0 = inv00 * g[0]! + inv01 * g[1]! + inv02 * g[2]!
    const d1 = inv10 * g[0]! + inv11 * g[1]! + inv12 * g[2]!
    const d2 = inv20 * g[0]! + inv21 * g[1]! + inv22 * g[2]!
    let step = 1
    while (step > 1e-6) {
      const nc1 = c1 - step * d0
      const nc2 = c2 - step * d1
      const nc4 = c4 - step * d2
      let ok = Math.abs(nc1) < 1
      if (ok) {
        for (const [, e1, e2, e4] of orbits) {
          if (1 + nc1 * e1 + nc2 * e2 + nc4 * e4 <= 1e-12) {
            ok = false
            break
          }
        }
      }
      if (ok) {
        c1 = nc1
        c2 = nc2
        c4 = nc4
        break
      }
      step *= 0.5
    }
  }

  let hMm = cV + (2 * cE) / (1 + c1)
  let hMt = 0
  let hTt = 0
  let sSqEnt = 0
  for (let i = 0; i < 4; i++) {
    const [mult, e1, e2, e4, m1, m3] = orbits[i]!
    const pi = (1 + c1 * e1 + c2 * e2 + c4 * e4) / 16
    const w = ((cSq / 256) * mult) / pi
    hMm += w * m1 * m1
    hMt += w * m1 * m3
    hTt += w * m3 * m3
    sSqEnt += mult * pi * Math.log(pi)
  }
  const sEEnt =
    2 * (0.25 * (1 + c1)) * Math.log(0.25 * (1 + c1)) +
    2 * (0.25 * (1 - c1)) * Math.log(0.25 * (1 - c1))
  const sVEnt = -Math.log(2)
  const betaF = -0.5 * z * beta * c1 + cSq * sSqEnt + cE * sEEnt + cV * sVEnt
  const schur = nSq > 0 ? hMm - (hMt * hMt) / hTt : hMm
  return [c1, c2, c4, betaF, schur]
}

export function cvmPotts3Paramag(
  beta: number,
  z: number,
  nSq: number,
): readonly [number, number, number] {
  const cSq = nSq
  const cE = 0.5 * z - 4 * nSq
  const cV = 1 + 4 * nSq - z
  const configs: Array<readonly [number, number, number]> = []
  for (let s0 = 0; s0 < 3; s0++) {
    for (let s1 = 0; s1 < 3; s1++) {
      for (let s2 = 0; s2 < 3; s2++) {
        for (let s3 = 0; s3 < 3; s3++) {
          const ne =
            (s0 === s1 ? 1 : 0) +
            (s1 === s2 ? 1 : 0) +
            (s2 === s3 ? 1 : 0) +
            (s3 === s0 ? 1 : 0)
          const f1 =
            ((s0 === 0 ? 1 : 0) +
              (s1 === 0 ? 1 : 0) +
              (s2 === 0 ? 1 : 0) +
              (s3 === 0 ? 1 : 0)) /
              4 -
            1 / 3
          const e00 =
            ((s0 === 0 && s1 === 0 ? 1 : 0) +
              (s1 === 0 && s2 === 0 ? 1 : 0) +
              (s2 === 0 && s3 === 0 ? 1 : 0) +
              (s3 === 0 && s0 === 0 ? 1 : 0)) /
            4
          const e11 =
            ((s0 === 1 && s1 === 1 ? 1 : 0) +
              (s1 === 1 && s2 === 1 ? 1 : 0) +
              (s2 === 1 && s3 === 1 ? 1 : 0) +
              (s3 === 1 && s0 === 1 ? 1 : 0) +
              (s0 === 2 && s1 === 2 ? 1 : 0) +
              (s1 === 2 && s2 === 2 ? 1 : 0) +
              (s2 === 2 && s3 === 2 ? 1 : 0) +
              (s3 === 2 && s0 === 2 ? 1 : 0)) /
            4
          configs.push([ne, f1, e00 - 0.5 * e11])
        }
      }
    }
  }

  const sqU = (kVal: number): number => {
    let zSum = 0
    let uSum = 0
    for (const [ne] of configs) {
      const w = Math.exp(kVal * ne)
      zSum += w
      uSum += w * (ne * 0.25)
    }
    return uSum / zSum
  }

  let kEff = beta
  let u = 0
  if (nSq === 0) {
    const eb = Math.exp(beta)
    u = eb / (eb + 2)
  } else {
    let lo = 0
    let hi = beta * 2 + 1
    for (let it = 0; it < 80; it++) {
      const mid = 0.5 * (lo + hi)
      const uMid = sqU(mid)
      const f = 4 * cSq * mid + cE * Math.log((2 * uMid) / (1 - uMid)) - 0.5 * z * beta
      if (f < 0) lo = mid
      else hi = mid
    }
    kEff = 0.5 * (lo + hi)
    u = sqU(kEff)
  }

  let e11 = 0
  let e12 = 0
  let e22 = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const p = a === b ? u / 3 : (1 - u) / 6
      const f1 = ((a === 0 ? 1 : 0) + (b === 0 ? 1 : 0)) * 0.5 - 1 / 3
      const f2 =
        (a === 0 && b === 0 ? 1 : 0) -
        0.5 * ((a === 1 && b === 1 ? 1 : 0) + (a === 2 && b === 2 ? 1 : 0))
      e11 += p * f1 * f1
      e12 += p * f1 * f2
      e22 += p * f2 * f2
    }
  }
  const detE = e11 * e22 - e12 * e12
  const ie00 = e22 / detE
  const ie01 = -e12 / detE
  const ie11 = e11 / detE

  let schur = 0
  if (nSq === 0) {
    const h00 = cE * ie00 + cV * 4.5
    const h01 = cE * ie01
    const h11 = cE * ie11
    schur = h00 - (h01 * h01) / h11
  } else {
    let zSum = 0
    let s11 = 0
    let s12 = 0
    let s22 = 0
    for (const [ne, f1, f2] of configs) {
      const w = Math.exp(kEff * ne)
      zSum += w
      s11 += w * f1 * f1
      s12 += w * f1 * f2
      s22 += w * f2 * f2
    }
    const c11 = s11 / zSum
    const c12 = s12 / zSum
    const c22 = s22 / zSum
    const detSq = c11 * c22 - c12 * c12
    const isq00 = c22 / detSq
    const isq01 = -c12 / detSq
    const isq11 = c11 / detSq
    const h00 = cSq * isq00 + cE * ie00 + cV * 4.5
    const h01 = cSq * isq01 + cE * ie01
    const h11 = cSq * isq11 + cE * ie11
    schur = h00 - (h01 * h01) / h11
  }
  return [kEff, u, schur]
}

function solvePotts3BetaUTree(b: number): number {
  let lo = 0.05
  let hi = Math.log((b + 2) / (b - 1))
  for (let it = 0; it < 80; it++) {
    const mid = 0.5 * (lo + hi)
    const w = Math.exp(mid)
    let r = 100
    for (let k = 0; k < 300; k++) {
      const nr = ((w * r + 2) / (r + w + 1)) ** b
      if (Math.abs(nr - r) < 1e-13) {
        r = nr
        break
      }
      r = nr
    }
    if (r > 1 + 1e-6) hi = mid
    else lo = mid
  }
  return 0.5 * (lo + hi)
}

export function peierlsTailBound(r: number): number {
  return (r ** 24 * (25 - 24 * r)) / (1 - r) ** 2
}

export function runPart2LoopyKmsBounds(): LoopyKmsBoundsReport {
  const deltaWall = 24
  const dualBranching = 23
  const muDfs = 4 * deltaWall
  const muFc = 24 * (24 / 23) ** 23 // 63.87480284733071
  // Known {3,4,3,4} dual-graph edge-isoperimetric lower constant (Peierls ray-exit k < n
  // and minimum cutset area n_0 = 24 only require hyperbolic Cheeger h_E({3,4,3,4}) >= 1).
  const hEdgeLower = 12.55

  const rTarget = 0.75
  const tailSum = peierlsTailBound(rTarget)
  const thetaPercLo = 1 - tailSum

  const qDfs = rTarget / muDfs
  const qFc = rTarget / muFc
  const pDual = 22 / 23

  const bUIsing = Math.atanh(1 / 23)
  const bSgIsing = Math.atanh(1 / Math.sqrt(23))
  const isingPeierls: PeierlsModelBound = {
    qStates: 2,
    betaUTree: bUIsing,
    betaLinTree: bUIsing,
    betaSgTree: bSgIsing,
    betaDualUnique: Math.atanh(pDual),
    betaPeierlsFc: 0.5 * Math.log(2 / qFc - 1),
    betaPeierlsDfs: 0.5 * Math.log(2 / qDfs - 1),
    peierlsTailSumAtDfs: tailSum,
    thetaPercLowerAtDfs: thetaPercLo,
    twoPointFreeLowerAtDfs: 0.5 * thetaPercLo * thetaPercLo,
  }

  const bUPotts3 = solvePotts3BetaUTree(23)
  const bLinPotts3 = Math.log(25 / 22)
  const bSgPotts3 = Math.log((Math.sqrt(23) + 2) / (Math.sqrt(23) - 1))
  const potts3Peierls: PeierlsModelBound = {
    qStates: 3,
    betaUTree: bUPotts3,
    betaLinTree: bLinPotts3,
    betaSgTree: bSgPotts3,
    betaDualUnique: Math.log(3 / (1 - pDual) - 2),
    betaPeierlsFc: Math.log(3 / qFc - 2),
    betaPeierlsDfs: Math.log(3 / qDfs - 2),
    peierlsTailSumAtDfs: tailSum,
    thetaPercLowerAtDfs: thetaPercLo,
    twoPointFreeLowerAtDfs: (2 / 3) * thetaPercLo * thetaPercLo,
  }

  const bisectIsing = (z: number, nSq: number, loIn: number, hiIn: number): number => {
    let lo = loIn
    let hi = hiIn
    for (let it = 0; it < 70; it++) {
      const mid = 0.5 * (lo + hi)
      if (cvmIsingParamag(mid, z, nSq)[4] > 0) lo = mid
      else hi = mid
    }
    return 0.5 * (lo + hi)
  }
  const bisectPotts3 = (z: number, nSq: number, loIn: number, hiIn: number): number => {
    let lo = loIn
    let hi = hiIn
    for (let it = 0; it < 70; it++) {
      const mid = 0.5 * (lo + hi)
      if (cvmPotts3Paramag(mid, z, nSq)[2] > 0) lo = mid
      else hi = mid
    }
    return 0.5 * (lo + hi)
  }

  const z2IsingBetheBetaC = Math.atanh(1 / 3)
  const z2IsingCvmBetaC = bisectIsing(4, 1, 0.35, 0.45)
  const z2IsingExactBetaC = 0.5 * Math.log(1 + Math.SQRT2)

  const z2Potts3BetheBetaLin = Math.log(2.5)
  const z2Potts3CvmBetaLin = bisectPotts3(4, 1, 0.85, 1.1)
  const z2Potts3ExactBetaC = Math.log(1 + Math.sqrt(3))

  const honeycombIsingCvmBetaC = bisectIsing(24, 24, 0.04, 0.05)
  const honeycombPotts3CvmBetaLin = bisectPotts3(24, 24, 0.11, 0.14)

  const betas = [0.01, 0.02, 0.03, 0.04, 0.0435]
  const cvmCurve: CvmComparisonPoint[] = []
  for (const b of betas) {
    const c1Bethe = Math.tanh(b)
    const fBethe =
      -12 * b * c1Bethe +
      12 *
        (2 * (0.25 * (1 + c1Bethe)) * Math.log(0.25 * (1 + c1Bethe)) +
          2 * (0.25 * (1 - c1Bethe)) * Math.log(0.25 * (1 - c1Bethe))) +
      23 * Math.log(2)
    const [c1Cvm, c2Cvm, , fCvm] = cvmIsingParamag(b, 24, 24)
    const eb = Math.exp(b)
    const uBethe = eb / (eb + 2)
    const [, uCvm] = cvmPotts3Paramag(b, 24, 24)
    cvmCurve.push({
      beta: b,
      isingC1Bethe: c1Bethe,
      isingC1Cvm: c1Cvm,
      isingC2Cvm: c2Cvm,
      isingFBethe: fBethe,
      isingFCvm: fCvm,
      potts3UBethe: uBethe,
      potts3UCvm: uCvm,
    })
  }

  return {
    deltaWall,
    dualBranching,
    muDfs,
    muFc,
    hEdgeLower,
    isingPeierls,
    potts3Peierls,
    cvmMobiusSq: 24,
    cvmMobiusEdge: -84,
    cvmMobiusVert: 73,
    z2IsingBetheBetaC,
    z2IsingCvmBetaC,
    z2IsingExactBetaC,
    z2Potts3BetheBetaLin,
    z2Potts3CvmBetaLin,
    z2Potts3ExactBetaC,
    honeycombIsingBetheBetaU: bUIsing,
    honeycombIsingCvmBetaC,
    honeycombPotts3BetheBetaLin: bLinPotts3,
    honeycombPotts3CvmBetaLin,
    cvmCurve,
  }
}

// =================================================================================================
// 3. PART 3: COMPACT BOUNDARYLESS {3,4,3,4} QUOTIENTS (M_64, M_512) VS FLAT D_4 MONTE CARLO
// =================================================================================================

const M512_EXT: readonly number[] = [
  5, 1, 0, 1, 4, 6, 5, 6, 0, 3, 7, 4, 7, 7, 4, 2, 1, 7, 7, 4, 1, 6, 7, 6,
]

function d4Roots24(): Array<readonly [number, number, number, number]> {
  const roots: Array<readonly [number, number, number, number]> = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const x = [0, 0, 0, 0]
          x[i] = si
          x[j] = sj
          roots.push([x[0]!, x[1]!, x[2]!, x[3]!])
        }
      }
    }
  }
  return roots
}

function d4ToBasis(x: readonly [number, number, number, number]): readonly [number, number, number, number] {
  const b3 = divEuclid(x[0] + x[1] + x[2] + x[3], 2)
  return [x[0] - b3, x[1] - b3, x[2] - b3, b3]
}

export interface SpinGraph {
  readonly name: string
  readonly nSites: number
  readonly neighbors: readonly Int32Array[]
  readonly antipode: Int32Array
  readonly antipodeDistance: number
  readonly triangles: number
  readonly ridgeFourCyclesPerSite: number
  readonly totalRidgeFourCycles: number
  readonly totalFourCyclesPerSite: number
  readonly uniqueDist2Neighbors: number
  readonly injectivityRadius3434: number
  readonly maxNontrivEig: number
  readonly spectralGap: number
  readonly isCoverOfM64: boolean
}

function countLocalFourCyclesAndDist2(
  neighbors: readonly Int32Array[],
  dist: Int32Array,
): readonly [number, number] {
  const n = neighbors.length
  const common = new Int32Array(n)
  const nb0 = neighbors[0]!
  for (let a = 0; a < 24; a++) {
    const u = nb0[a]!
    const nbu = neighbors[u]!
    for (let b = 0; b < 24; b++) {
      const w = nbu[b]!
      if (w !== 0) common[w] = common[w]! + 1
    }
  }
  let totalFourCycles = 0
  let uniqueDist2 = 0
  for (let w = 0; w < n; w++) {
    const c = common[w]!
    if (c >= 2) totalFourCycles += (c * (c - 1)) / 2
    if (dist[w]! === 2) uniqueDist2++
  }
  return [totalFourCycles, uniqueDist2]
}

function popcount32(xIn: number): number {
  let x = xIn >>> 0
  let c = 0
  while (x !== 0) {
    c++
    x &= x - 1
  }
  return c
}

export function verifyAndBuildCayleyGraph(
  name: string,
  dim: number,
  colors: readonly number[],
): SpinGraph {
  const n = 1 << dim
  const roots = d4Roots24()
  const neighbors: Int32Array[] = Array.from({ length: n }, () => new Int32Array(24))
  for (let g = 0; g < n; g++) {
    const nb = neighbors[g]!
    for (let a = 0; a < 24; a++) {
      nb[a] = g ^ colors[a]!
    }
  }

  let triangles = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      const ab = colors[a]! ^ colors[b]!
      for (let c = b + 1; c < 24; c++) {
        if (ab === colors[c]!) triangles++
      }
    }
  }

  let commCount = 0
  for (let a = 0; a < 24; a++) {
    const ra = roots[a]!
    for (let b = a + 1; b < 24; b++) {
      const rb = roots[b]!
      if (ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3] === 1) {
        commCount++
      }
    }
  }
  if (commCount !== 96) throw new Error(`Expected 96 commuting pairs, got ${commCount}`)

  let maxNontrivEig = 0
  for (let chi = 2; chi < n; chi++) {
    let s = 0
    for (let a = 0; a < 24; a++) {
      const par = popcount32(chi & colors[a]!) & 1
      s += par === 1 ? -1 : 1
    }
    if (Math.abs(s) > maxNontrivEig) maxNontrivEig = Math.abs(s)
  }
  const spectralGap = (24 - maxNontrivEig) / 24

  const dist = new Int32Array(n).fill(-1)
  dist[0] = 0
  const q: number[] = [0]
  let head = 0
  while (head < q.length) {
    const u = q[head++]!
    const nb = neighbors[u]!
    for (let a = 0; a < 24; a++) {
      const v = nb[a]!
      if (dist[v]! === -1) {
        dist[v] = dist[u]! + 1
        q.push(v)
      }
    }
  }
  const [totalFourCyclesPerSite, uniqueDist2Neighbors] = countLocalFourCyclesAndDist2(
    neighbors,
    dist,
  )
  const injectivityRadius3434 =
    triangles === 0 ? (uniqueDist2Neighbors === 456 && totalFourCyclesPerSite === 96 ? 2 : 1) : 0

  let maxD = 0
  let antiShift = 0
  for (let u = 0; u < n; u++) {
    if (dist[u]! > maxD) {
      maxD = dist[u]!
      antiShift = u
    }
  }
  const antipode = new Int32Array(n)
  for (let g = 0; g < n; g++) antipode[g] = g ^ antiShift

  let isCoverOfM64 = dim >= 6
  if (isCoverOfM64) {
    for (let a = 0; a < 24; a++) {
      if (colors[a]! % 64 !== 2 * a + 1) {
        isCoverOfM64 = false
        break
      }
    }
  }

  return {
    name,
    nSites: n,
    neighbors,
    antipode,
    antipodeDistance: maxD,
    triangles,
    ridgeFourCyclesPerSite: 96,
    totalRidgeFourCycles: (n * 96) / 4,
    totalFourCyclesPerSite,
    uniqueDist2Neighbors,
    injectivityRadius3434,
    maxNontrivEig,
    spectralGap,
    isCoverOfM64,
  }
}

export function buildD4FlatGraph(l: number): SpinGraph {
  const n = l * l * l * l
  const rootsBasis = d4Roots24().map((r) => d4ToBasis(r))
  const encode = (c0: number, c1: number, c2: number, c3: number): number =>
    (((remEuclid(c0, l) * l + remEuclid(c1, l)) * l + remEuclid(c2, l)) * l) + remEuclid(c3, l)

  const neighbors: Int32Array[] = Array.from({ length: n }, () => new Int32Array(24))
  const antipode = new Int32Array(n)
  const half = Math.floor(l / 2)
  for (let c0 = 0; c0 < l; c0++) {
    for (let c1 = 0; c1 < l; c1++) {
      for (let c2 = 0; c2 < l; c2++) {
        for (let c3 = 0; c3 < l; c3++) {
          const u = encode(c0, c1, c2, c3)
          antipode[u] = encode(c0 + half, c1 + half, c2 + half, c3 + half)
          const nb = neighbors[u]!
          for (let k = 0; k < 24; k++) {
            const r = rootsBasis[k]!
            nb[k] = encode(c0 + r[0], c1 + r[1], c2 + r[2], c3 + r[3])
          }
        }
      }
    }
  }

  // Dynamic triangle count per site
  const isNb0 = new Uint8Array(n)
  const nb0 = neighbors[0]!
  for (let a = 0; a < 24; a++) isNb0[nb0[a]!] = 1
  let triTwice = 0
  for (let a = 0; a < 24; a++) {
    const nbu = neighbors[nb0[a]!]!
    for (let b = 0; b < 24; b++) {
      if (isNb0[nbu[b]!] === 1) triTwice++
    }
  }
  const triangles = triTwice / 2

  // Exact 4D DFT spectrum over (Z / L Z)^4 \ {0}
  const twoPiOverL = (2 * Math.PI) / l
  let maxNontrivEig = 0
  for (let k0 = 0; k0 < l; k0++) {
    for (let k1 = 0; k1 < l; k1++) {
      for (let k2 = 0; k2 < l; k2++) {
        for (let k3 = 0; k3 < l; k3++) {
          if (k0 === 0 && k1 === 0 && k2 === 0 && k3 === 0) continue
          let sum = 0
          for (let ri = 0; ri < 24; ri++) {
            const r = rootsBasis[ri]!
            const dot = k0 * r[0] + k1 * r[1] + k2 * r[2] + k3 * r[3]
            sum += Math.cos(twoPiOverL * dot)
          }
          const ev = Math.round(Math.abs(sum))
          if (ev > maxNontrivEig) maxNontrivEig = ev
        }
      }
    }
  }
  const spectralGap = (24 - maxNontrivEig) / 24

  const dist = new Int32Array(n).fill(-1)
  dist[0] = 0
  const q: number[] = [0]
  let head = 0
  while (head < q.length) {
    const u = q[head++]!
    const nb = neighbors[u]!
    for (let a = 0; a < 24; a++) {
      const v = nb[a]!
      if (dist[v]! === -1) {
        dist[v] = dist[u]! + 1
        q.push(v)
      }
    }
  }
  const [totalFourCyclesPerSite, uniqueDist2Neighbors] = countLocalFourCyclesAndDist2(
    neighbors,
    dist,
  )

  return {
    name: 'd4_flat_256',
    nSites: n,
    neighbors,
    antipode,
    antipodeDistance: dist[antipode[0]!]!,
    triangles,
    ridgeFourCyclesPerSite: 0,
    totalRidgeFourCycles: 0,
    totalFourCyclesPerSite,
    uniqueDist2Neighbors,
    injectivityRadius3434: 0,
    maxNontrivEig,
    spectralGap,
    isCoverOfM64: false,
  }
}

function madrasSokalTauInt(series: Float64Array): readonly [number, number] {
  const n = series.length
  if (n < 4) return [0.5, 0]
  let mean = 0
  for (let i = 0; i < n; i++) mean += series[i]!
  mean /= n
  let c0 = 0
  for (let i = 0; i < n; i++) {
    const d = series[i]! - mean
    c0 += d * d
  }
  c0 /= n
  if (c0 <= 1e-18) return [0.5, 0]
  let tau = 0.5
  const maxLag = Math.min(Math.floor(n / 3), 40)
  for (let lag = 1; lag <= maxLag; lag++) {
    let ct = 0
    const cnt = n - lag
    for (let i = 0; i < cnt; i++) {
      ct += (series[i]! - mean) * (series[i + lag]! - mean)
    }
    const rho = ct / cnt / c0
    if (rho <= 0) break
    tau += rho
    if (lag >= 5 * tau) break
  }
  const se = Math.sqrt((2 * tau * c0) / n)
  return [tau, se]
}

export interface McBetaPoint {
  readonly beta: number
  readonly meanAbsM: number
  readonly errAbsM: number
  readonly susceptibility: number
  readonly errSusceptibility: number
  readonly binderU4: number
  readonly errBinderU4: number
  readonly antipodeCorr: number
  readonly errAntipodeCorr: number
  readonly meanTauInt: number
  readonly bethe23FreeCorrAtD: number
}

export interface GraphMcSweep {
  readonly graphName: string
  readonly nSites: number
  readonly qStates: number
  readonly antipodeDistance: number
  readonly triangles: number
  readonly ridgeFourCyclesPerSite: number
  readonly totalRidgeFourCycles: number
  readonly totalFourCyclesPerSite: number
  readonly uniqueDist2Neighbors: number
  readonly injectivityRadius3434: number
  readonly maxNontrivEig: number
  readonly spectralGap: number
  readonly isCoverOfM64: boolean
  readonly peakSuscBeta: number
  readonly peakSuscValue: number
  readonly points: readonly McBetaPoint[]
}

export function runGraphMcSweep(
  graph: SpinGraph,
  qStates: number,
  betas: readonly number[],
  nChains: number,
  thermSweeps: number,
  measSweeps: number,
  streamBase: bigint,
): GraphMcSweep {
  const n = graph.nSites
  const nbFlat = new Int32Array(n * 24)
  for (let u = 0; u < n; u++) {
    const nb = graph.neighbors[u]!
    const off = u * 24
    for (let a = 0; a < 24; a++) nbFlat[off + a] = nb[a]!
  }
  const spins = new Uint8Array(n)
  const stack = new Int32Array(n)
  const inCluster = new Uint32Array(n)
  let clStamp = 0
  const points: McBetaPoint[] = []

  const mSeries = new Float64Array(measSweeps)
  const cSeries = new Float64Array(measSweeps)
  const isingExp = new Float64Array(49)
  const pottsExp = new Float64Array(25)
  const SQRT3_HALF = 0.8660254037844386

  const meanAndSem = (vals: readonly number[]): readonly [number, number] => {
    const k = vals.length
    let mu = 0
    for (const v of vals) mu += v
    mu /= k
    let vSum = 0
    for (const v of vals) vSum += (v - mu) * (v - mu)
    return [mu, Math.sqrt(vSum / Math.max(1, k - 1) / k)]
  }

  for (let bi = 0; bi < betas.length; bi++) {
    const beta = betas[bi]!
    const pAdd = qStates === 2 ? 1 - Math.exp(-2 * beta) : 1 - Math.exp(-beta)
    for (let de = 1; de <= 48; de++) isingExp[de] = Math.exp(-beta * de)
    for (let de = 1; de <= 24; de++) pottsExp[de] = Math.exp(-beta * de)

    const chainM: number[] = []
    const chainChi: number[] = []
    const chainU4: number[] = []
    const chainCorr: number[] = []
    let chainMSe2 = 0
    let chainCSe2 = 0
    let tauSum = 0

    for (let ch = 0; ch < nChains; ch++) {
      const rng = DetRng.fromStream(BASE_SEED, streamBase + BigInt(bi) * 31n + BigInt(ch) * 7n)
      if (ch % 2 === 0) {
        for (let u = 0; u < n; u++) spins[u] = rng.nextUsize(qStates)
      } else {
        spins.fill(0)
      }

      const totalSweeps = thermSweeps + measSweeps
      let m1Sum = 0
      let m2Sum = 0
      let m4Sum = 0
      let corrSum = 0

      for (let sweep = 0; sweep < totalSweeps; sweep++) {
        if (qStates === 2) {
          for (let u = 0; u < n; u++) {
            const spU = spins[u]!
            const su = 1 - (spU << 1)
            const off = u * 24
            let ones = 0
            for (let a = 0; a < 24; a++) {
              ones += spins[nbFlat[off + a]!]!
            }
            const nbSum = 24 - (ones << 1)
            const de = 2 * su * nbSum
            if (de <= 0 || rng.nextUnit() < isingExp[de]!) {
              spins[u] = spU ^ 1
            }
          }
        } else {
          for (let u = 0; u < n; u++) {
            const oldS = spins[u]!
            const propS = (oldS + 1 + rng.nextUsize(2)) % 3
            const off = u * 24
            let sameOld = 0
            let sameNew = 0
            for (let a = 0; a < 24; a++) {
              const sv = spins[nbFlat[off + a]!]!
              if (sv === oldS) sameOld++
              else if (sv === propS) sameNew++
            }
            const de = sameOld - sameNew
            if (de <= 0 || rng.nextUnit() < pottsExp[de]!) {
              spins[u] = propS
            }
          }
        }

        for (let wStep = 0; wStep < 2; wStep++) {
          const seed = rng.nextUsize(n)
          const oldS = spins[seed]!
          const newS = qStates === 2 ? oldS ^ 1 : (oldS + 1 + rng.nextUsize(2)) % 3
          clStamp = (clStamp + 1) >>> 0
          let sp = 0
          inCluster[seed] = clStamp
          spins[seed] = newS
          stack[sp++] = seed
          while (sp > 0) {
            const u = stack[--sp]!
            const off = u * 24
            for (let a = 0; a < 24; a++) {
              const v = nbFlat[off + a]!
              if (inCluster[v]! !== clStamp && spins[v]! === oldS && rng.nextUnit() < pAdd) {
                inCluster[v] = clStamp
                spins[v] = newS
                stack[sp++] = v
              }
            }
          }
        }

        if (sweep >= thermSweeps) {
          const mIdx = sweep - thermSweeps
          let absM = 0
          let ac = 0
          if (qStates === 2) {
            let mag = 0
            let corr = 0
            for (let u = 0; u < n; u++) {
              const su = spins[u]! === 0 ? 1 : -1
              const sa = spins[graph.antipode[u]!]! === 0 ? 1 : -1
              mag += su
              corr += su * sa
            }
            absM = Math.abs(mag) / n
            ac = corr / n
          } else {
            let c0 = 0
            let c1 = 0
            let c2 = 0
            let same = 0
            for (let u = 0; u < n; u++) {
              const su = spins[u]!
              if (su === 0) c0++
              else if (su === 1) c1++
              else c2++
              if (su === spins[graph.antipode[u]!]!) same++
            }
            const re = c0 - 0.5 * (c1 + c2)
            const im = SQRT3_HALF * (c1 - c2)
            absM = Math.sqrt(re * re + im * im) / n
            ac = (1.5 * same) / n - 0.5
          }
          const m2 = absM * absM
          m1Sum += absM
          m2Sum += m2
          m4Sum += m2 * m2
          corrSum += ac
          mSeries[mIdx] = absM
          cSeries[mIdx] = ac
        }
      }

      const m1 = m1Sum / measSweeps
      const m2 = m2Sum / measSweeps
      const m4 = m4Sum / measSweeps
      const chi = n * Math.max(0, m2 - m1 * m1)
      const u4 =
        m2 > 1e-15 ? (qStates === 2 ? 1 - m4 / (3 * m2 * m2) : 1 - m4 / (2 * m2 * m2)) : 0
      const [tauM, seM] = madrasSokalTauInt(mSeries)
      const [, seC] = madrasSokalTauInt(cSeries)
      tauSum += tauM
      chainMSe2 += seM * seM
      chainCSe2 += seC * seC
      chainM.push(m1)
      chainChi.push(chi)
      chainU4.push(u4)
      chainCorr.push(corrSum / measSweeps)
    }

    const [meanAbsM, semM] = meanAndSem(chainM)
    const [susceptibility, errSusceptibility] = meanAndSem(chainChi)
    const [binderU4, errBinderU4] = meanAndSem(chainU4)
    const [antipodeCorr, semC] = meanAndSem(chainCorr)
    const msQuadM = Math.sqrt(chainMSe2) / nChains
    const msQuadC = Math.sqrt(chainCSe2) / nChains
    const thetaB23 =
      qStates === 2 ? Math.tanh(beta) : (Math.exp(beta) - 1) / (Math.exp(beta) + 2)
    points.push({
      beta,
      meanAbsM,
      errAbsM: Math.max(semM, msQuadM),
      susceptibility,
      errSusceptibility,
      binderU4,
      errBinderU4,
      antipodeCorr,
      errAntipodeCorr: Math.max(semC, msQuadC),
      meanTauInt: tauSum / nChains,
      bethe23FreeCorrAtD: thetaB23 ** graph.antipodeDistance,
    })
  }

  let peakSuscBeta = betas[0]!
  let peakSuscValue = -1
  for (const pt of points) {
    if (pt.susceptibility > peakSuscValue) {
      peakSuscValue = pt.susceptibility
      peakSuscBeta = pt.beta
    }
  }

  return {
    graphName: graph.name,
    nSites: graph.nSites,
    qStates,
    antipodeDistance: graph.antipodeDistance,
    triangles: graph.triangles,
    ridgeFourCyclesPerSite: graph.ridgeFourCyclesPerSite,
    totalRidgeFourCycles: graph.totalRidgeFourCycles,
    totalFourCyclesPerSite: graph.totalFourCyclesPerSite,
    uniqueDist2Neighbors: graph.uniqueDist2Neighbors,
    injectivityRadius3434: graph.injectivityRadius3434,
    maxNontrivEig: graph.maxNontrivEig,
    spectralGap: graph.spectralGap,
    isCoverOfM64: graph.isCoverOfM64,
    peakSuscBeta,
    peakSuscValue,
    points,
  }
}

export interface BinderCrossingReport {
  readonly pointLowBeta: number
  readonly pointHighBeta: number
  readonly resolvedLowBeta: number
  readonly resolvedHighBeta: number
  readonly diffAtResolvedLow: number
  readonly errAtResolvedLow: number
  readonly zAtResolvedLow: number
  readonly diffAtResolvedHigh: number
  readonly errAtResolvedHigh: number
  readonly zAtResolvedHigh: number
  readonly statisticallyResolved: boolean
}

export interface CompactQuotientMcReport {
  readonly betaFExactAnalyticPinchOpen: boolean
  readonly nonAbelianRadius2QuotientOpen: boolean
  readonly isingSweeps: readonly GraphMcSweep[]
  readonly potts3Sweeps: readonly GraphMcSweep[]
  readonly isingBinderCrossing: BinderCrossingReport
  readonly potts3BinderCrossing: BinderCrossingReport
  readonly isingBinderCrossingLowBeta: number
  readonly isingBinderCrossingHighBeta: number
  readonly potts3BinderCrossingLowBeta: number
  readonly potts3BinderCrossingHighBeta: number
  readonly m512IsingPeierlsSatM: number
  readonly m512IsingPeierlsSatCorr: number
}

function analyzeBinderCrossing(small: GraphMcSweep, large: GraphMcSweep): BinderCrossingReport {
  const n = small.points.length
  let pointLoIdx = 0
  let pointHiIdx = n - 1
  for (let j = 0; j < n - 1; j++) {
    const d0 = large.points[j]!.binderU4 - small.points[j]!.binderU4
    const d1 = large.points[j + 1]!.binderU4 - small.points[j + 1]!.binderU4
    if (d0 <= 0 && d1 >= 0) {
      pointLoIdx = j
      pointHiIdx = j + 1
      break
    }
  }
  const pointLowBeta = small.points[pointLoIdx]!.beta
  const pointHighBeta = small.points[pointHiIdx]!.beta

  const diffs: number[] = []
  const errs: number[] = []
  const zs: number[] = []
  for (let j = 0; j < n; j++) {
    const d = large.points[j]!.binderU4 - small.points[j]!.binderU4
    const e = Math.hypot(large.points[j]!.errBinderU4, small.points[j]!.errBinderU4)
    const z = e > 1e-15 ? d / e : d > 0 ? 1e9 : d < 0 ? -1e9 : 0
    diffs.push(d)
    errs.push(e)
    zs.push(z)
  }

  let bestLo = -1
  let bestHi = -1
  for (let j = 0; j < n; j++) {
    if (zs[j]! < -2) {
      bestLo = j
    }
    if (bestLo >= 0 && bestHi < 0 && zs[j]! > 2) {
      bestHi = j
      break
    }
  }

  if (bestLo >= 0 && bestHi >= 0) {
    return {
      pointLowBeta,
      pointHighBeta,
      resolvedLowBeta: small.points[bestLo]!.beta,
      resolvedHighBeta: small.points[bestHi]!.beta,
      diffAtResolvedLow: diffs[bestLo]!,
      errAtResolvedLow: errs[bestLo]!,
      zAtResolvedLow: zs[bestLo]!,
      diffAtResolvedHigh: diffs[bestHi]!,
      errAtResolvedHigh: errs[bestHi]!,
      zAtResolvedHigh: zs[bestHi]!,
      statisticallyResolved: true,
    }
  }
  return {
    pointLowBeta,
    pointHighBeta,
    resolvedLowBeta: pointLowBeta,
    resolvedHighBeta: pointHighBeta,
    diffAtResolvedLow: diffs[pointLoIdx]!,
    errAtResolvedLow: errs[pointLoIdx]!,
    zAtResolvedLow: zs[pointLoIdx]!,
    diffAtResolvedHigh: diffs[pointHiIdx]!,
    errAtResolvedHigh: errs[pointHiIdx]!,
    zAtResolvedHigh: zs[pointHiIdx]!,
    statisticallyResolved: false,
  }
}

export function buildM64AndM512Graphs(): { readonly m64: SpinGraph; readonly m512: SpinGraph } {
  const c64: number[] = []
  const c512: number[] = []
  for (let a = 0; a < 24; a++) {
    c64.push(2 * a + 1)
    c512.push((2 * a + 1) | (M512_EXT[a]! << 6))
  }
  return {
    m64: verifyAndBuildCayleyGraph('m64_3434', 6, c64),
    m512: verifyAndBuildCayleyGraph('m512_3434', 9, c512),
  }
}

export function runPart3CompactQuotientMc(smoke: boolean): CompactQuotientMcReport {
  const { m64: gM64, m512: gM512 } = buildM64AndM512Graphs()
  const gD4 = buildD4FlatGraph(4)

  const nChains = smoke ? 4 : 6
  const therm = smoke ? 24 : 36
  const meas = smoke ? 60 : 120

  const betasIsing = [0.025, 0.04, 0.044, 0.05, 0.065, 0.12, 0.25]
  const betasPotts = [0.07, 0.105, 0.12, 0.13, 0.155, 0.22, 0.6]

  const isingM64 = runGraphMcSweep(gM64, 2, betasIsing, nChains, therm, meas, 10000n)
  const isingM512 = runGraphMcSweep(gM512, 2, betasIsing, nChains, therm, meas, 20000n)
  const isingD4 = runGraphMcSweep(gD4, 2, betasIsing, nChains, therm, meas, 30000n)

  const pottsM64 = runGraphMcSweep(gM64, 3, betasPotts, nChains, therm, meas, 40000n)
  const pottsM512 = runGraphMcSweep(gM512, 3, betasPotts, nChains, therm, meas, 50000n)
  const pottsD4 = runGraphMcSweep(gD4, 3, betasPotts, nChains, therm, meas, 60000n)

  const satM512 = runGraphMcSweep(gM512, 2, [2.8], 2, 16, 24, 70000n)

  const isingBinderCrossing = analyzeBinderCrossing(isingM64, isingM512)
  const potts3BinderCrossing = analyzeBinderCrossing(pottsM64, pottsM512)

  return {
    betaFExactAnalyticPinchOpen: true,
    nonAbelianRadius2QuotientOpen: true,
    isingSweeps: [isingM64, isingM512, isingD4],
    potts3Sweeps: [pottsM64, pottsM512, pottsD4],
    isingBinderCrossing,
    potts3BinderCrossing,
    isingBinderCrossingLowBeta: isingBinderCrossing.resolvedLowBeta,
    isingBinderCrossingHighBeta: isingBinderCrossing.resolvedHighBeta,
    potts3BinderCrossingLowBeta: potts3BinderCrossing.resolvedLowBeta,
    potts3BinderCrossingHighBeta: potts3BinderCrossing.resolvedHighBeta,
    m512IsingPeierlsSatM: satM512.points[0]!.meanAbsM,
    m512IsingPeierlsSatCorr: satM512.points[0]!.antipodeCorr,
  }
}

export interface PolyDistQldpcLoopyKmsSuite {
  readonly mode: 'smoke' | 'full'
  readonly polyQldpc: PolyQldpcReport
  readonly loopyKmsBounds: LoopyKmsBoundsReport
  readonly compactQuotientMc: CompactQuotientMcReport
}

export function runPolyDistQldpcAndLoopyKmsSuite(smoke = false): PolyDistQldpcLoopyKmsSuite {
  return {
    mode: smoke ? 'smoke' : 'full',
    polyQldpc: runPart1PolyQldpc(smoke),
    loopyKmsBounds: runPart2LoopyKmsBounds(),
    compactQuotientMc: runPart3CompactQuotientMc(smoke),
  }
}
