// =================================================================================================
// MIXED-C2 2-TERM PRODUCT EXPANSION, FINITE RAMANUJAN X^{17, q} ker(H^T) = 0,
// AND SUSTAINED T=10 SINGLE-SHOT 4D qLDPC DECODER ENGINE
// =================================================================================================
//
// Strictly deterministic (SplitMix64 PRNG only), pure TypeScript mirror + analytical verifier +
// live Rust JSON parity loader.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
export const RUST_CRATE_DIR = resolve(THIS_DIR, 'mixed-c2-single-shot-4d-qldpc-rust')

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 PRNG (BIT-FOR-BIT PARITY WITH RUST ENGINE)
// =================================================================================================

const BASE_SEED = 0x5649_4245_3232_3130n // "VIBE2210"
const GOLDEN64 = 0x9e37_79b9_7f4a_7c15n
const STREAM_OFFSET64 = 0x517c_c1b7_2722_0a95n
const MIX_MUL1 = 0xbf58_476d_1ce4_e5b9n
const MIX_MUL2 = 0x94d0_49bb_1331_11ebn
const MASK64 = 0xffff_ffff_ffff_ffffn
const INV_2POW53 = 1 / 9007199254740992

function mix64(z0: bigint): bigint {
  let z = z0 & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

export class DetRng {
  private state: bigint

  private constructor(state: bigint) {
    this.state = state & MASK64
  }

  static fromStream(seed: bigint, stream: bigint): DetRng {
    const inner = mix64((((stream + 1n) & MASK64) * GOLDEN64 + STREAM_OFFSET64) & MASK64)
    return new DetRng(mix64((seed ^ inner) & MASK64))
  }

  nextU64(): bigint {
    this.state = (this.state + GOLDEN64) & MASK64
    return mix64(this.state)
  }

  nextUnit(): number {
    return Number(this.nextU64() >> 11n) * INV_2POW53
  }

  nextTritNz(): number {
    return Number((this.nextU64() % 2n) + 1n)
  }

  nextUsize(bound: number): number {
    return Number(this.nextU64() % BigInt(bound))
  }
}

// =================================================================================================
// 2. TYPES MATCHING RUST JSON SCHEMA
// =================================================================================================

export interface LocalProductExpansionResult {
  codeName: string
  scope: string
  lengthN: number
  dimK: number
  distanceD: number
  samplesTested: number
  analyticRhoKpFloor: number
  analyticRhoProdFloor: number
  minEmpiricalRhoKp: number
  meanEmpiricalRhoKp: number
  minEmpiricalRhoProd: number
  meanEmpiricalRhoProd: number
  allSatisfyDisjointBoxBound: boolean
  allBeatAnalyticFloors: boolean
}

export interface MixedC2GlobalSoundnessResult {
  codeName: string
  samples: number
  pureB20MaxKappa: number
  pureB11MaxKappa: number
  pureB02MaxKappa: number
  mixed3BlockMaxKappa: number
  mixed3BlockMeanKappa: number
  gaugeInvarianceViolations: number
}

export interface NonExpandingCounterexample {
  dupColMinDistance: number
  dupColRhoKp: number
  dupColAlphaClPrimal: number
  unguardedD1SumWt: number
  unguardedD1TermWtSum: number
  unguardedD1RhoProd: number
  rep1dLengths: number[]
  rep1dSoundnessRatios: number[]
  rep1dAlphaClValues: number[]
}

export interface RamanujanTowerRung {
  name: string
  family: string
  primeQ: number
  nVertices: number
  nEdges: number
  mTrits: number
  rTrits: number
  kTritsFullRank: number
  simpleAndSymmetric: boolean
  bipartite: boolean
  lambda2Computed: number
  lambda2ResidualBound: number
  satisfiesRamanujan: boolean
  exactRankChecked: boolean
  rsUntwistedRankGf27: number
  rsUntwistedKerHtGf3: number
  grsTwistedRankGf27: number
  grsTwistedRankGf3: number
  grsTwistedKerHtGf3: number
  directGf3RankVerified: boolean
  kerHtIsZero: boolean
}

export interface Exact4DChainComplexReport {
  name: string
  baseName: string
  m0: number
  r0: number
  k0: number
  d0: number
  baseKerHtDim: number
  b2: number
  b1: number
  b0: number
  nData: number
  kLogical: number
  d4d: number
  mZ: number
  rZ: number
  mX: number
  rX: number
  d3D2Violations: number
  d2D1Violations: number
  mzHzViolations: number
  symplecticViolations: number
  rankHz: number
  rankHx: number
  rankMz: number
  rankMx: number
  exactMzEqImHz: boolean
  exactHomologyK: number
}

export interface CodeBenchMeta {
  name: string
  dimensionTag: string
  protocolNote: string
  nData: number
  kLogical: number
  distanceD: number
  mZ: number
  rZ: number
}

export interface ToricNoiselessDiagTest {
  patchL: number
  casesTested: number
  residualSyndromeFailures: number
  logicalFailures: number
  recoveryRate: number
}

export interface SingleShotPointResult {
  pNoise: number
  trials: number
  roundsT: number
  logicalFailures: number
  logicalFailRate: number
  wilsonLo: number
  wilsonHi: number
  meanResOverSMeas: number
  maxResOverSMeas: number
  meanResOverM: number
  meanRawMeasRate: number
  meanResMeasRate: number
  metaSynViolationRate: number
  roundResidualWeights: number[]
}

export interface FullMixedC2RustResult {
  mode: string
  elapsedMs: number
  part1MixedC2ProductExpansion: {
    localProductExpansion: LocalProductExpansionResult[]
    mixedC2GlobalSoundness: MixedC2GlobalSoundnessResult[]
    nonExpandingCounterexample: NonExpandingCounterexample
  }
  part2FiniteRamanujanTowerAndChainComplexes: {
    ramanujanCap: number
    ramanujanTower: RamanujanTowerRung[]
    exact4dChainComplexes: Exact4DChainComplexReport[]
  }
  part3SingleShotDecoderBenchmark: {
    roundsT: number
    trialsPhen: number
    trialsCirc: number
    toric2dNoiselessWeight2DiagTest: ToricNoiselessDiagTest
    code4dMds4Meta: CodeBenchMeta
    code4dRep4Meta: CodeBenchMeta
    baseline2dToricMeta: CodeBenchMeta
    baseline3dAsymMeta: CodeBenchMeta
    phenomenological4dMds4: SingleShotPointResult[]
    phenomenological4dRep4: SingleShotPointResult[]
    phenomenological2dToric: SingleShotPointResult[]
    phenomenological3dAsym: SingleShotPointResult[]
    noMetaControl4dMds4P010: SingleShotPointResult
    noMetaControl4dMds4P015: SingleShotPointResult
    noMetaControl4dRep4P025: SingleShotPointResult
    circuitLevel4dMds4: SingleShotPointResult[]
    circuitLevel2dToric: SingleShotPointResult[]
  }
}

export function loadRustResults(smoke: boolean): FullMixedC2RustResult {
  const path = resolve(RUST_CRATE_DIR, smoke ? 'results-smoke.json' : 'results-full.json')
  if (!existsSync(path)) {
    throw new Error(`Missing Rust result file: ${path}`)
  }
  return JSON.parse(readFileSync(path, 'utf8')) as FullMixedC2RustResult
}

// =================================================================================================
// 3. EXACT GF(27) ARITHMETIC & LOCAL PRODUCT EXPANSION MIRROR (BIT-FOR-BIT WITH RUST)
// =================================================================================================

interface Gf27Tables {
  add: Uint8Array[]
  sub: Uint8Array[]
  mul: Uint8Array[]
  inv: Uint8Array
}

function gf27AddRaw(a: number, b: number): number {
  return ((a % 3) + (b % 3)) % 3 + 3 * (((Math.floor(a / 3) % 3) + (Math.floor(b / 3) % 3)) % 3) +
    9 * (((Math.floor(a / 9) % 3) + (Math.floor(b / 9) % 3)) % 3)
}

function gf27SubRaw(a: number, b: number): number {
  return ((a % 3) + 3 - (b % 3)) % 3 + 3 * (((Math.floor(a / 3) % 3) + 3 - (Math.floor(b / 3) % 3)) % 3) +
    9 * (((Math.floor(a / 9) % 3) + 3 - (Math.floor(b / 9) % 3)) % 3)
}

function gf27MulRaw(a: number, b: number): number {
  const a0 = a % 3
  const a1 = Math.floor(a / 3) % 3
  const a2 = Math.floor(a / 9) % 3
  const b0 = b % 3
  const b1 = Math.floor(b / 3) % 3
  const b2 = Math.floor(b / 9) % 3
  const c0 = a0 * b0
  const c1 = a0 * b1 + a1 * b0
  const c2 = a0 * b2 + a1 * b1 + a2 * b0
  const c3 = a1 * b2 + a2 * b1
  const c4 = a2 * b2
  return ((c0 + 2 * c3) % 3) + 3 * ((c1 + 2 * c4 + c3) % 3) + 9 * ((c2 + c4) % 3)
}

let cachedGf27: Gf27Tables | null = null
export function getGf27Tables(): Gf27Tables {
  if (cachedGf27) return cachedGf27
  const add: Uint8Array[] = []
  const sub: Uint8Array[] = []
  const mul: Uint8Array[] = []
  const inv = new Uint8Array(27)
  for (let a = 0; a < 27; a++) {
    const ar = new Uint8Array(27)
    const sr = new Uint8Array(27)
    const mr = new Uint8Array(27)
    for (let b = 0; b < 27; b++) {
      ar[b] = gf27AddRaw(a, b)
      sr[b] = gf27SubRaw(a, b)
      const p = gf27MulRaw(a, b)
      mr[b] = p
      if (a !== 0 && p === 1) inv[a] = b
    }
    add.push(ar)
    sub.push(sr)
    mul.push(mr)
  }
  cachedGf27 = { add, sub, mul, inv }
  return cachedGf27
}

export function buildRs18Hloc(duplicateCol1 = false): number[][] {
  const gf = getGf27Tables()
  const h: number[][] = Array.from({ length: 8 }, () => new Array<number>(18).fill(0))
  for (let j = 0; j < 18; j++) {
    const evalPt = duplicateCol1 && j === 1 ? 0 : j
    let p = 1
    for (let r = 0; r < 8; r++) {
      h[r]![j] = p
      p = gf.mul[p]![evalPt]!
    }
  }
  return h
}

export function buildRsPrimalGen(duplicateCol1 = false): number[][] {
  const gf = getGf27Tables()
  const h = buildRs18Hloc(duplicateCol1)
  const mat = h.map((row) => row.slice())
  const pivCols: number[] = []
  let row = 0
  for (let col = 0; col < 18 && row < 8; col++) {
    let p = -1
    for (let i = row; i < 8; i++) {
      if (mat[i]![col]! !== 0) {
        p = i
        break
      }
    }
    if (p < 0) continue
    const tmp = mat[row]!
    mat[row] = mat[p]!
    mat[p] = tmp
    const iv = gf.inv[mat[row]![col]!]!
    for (let j = col; j < 18; j++) {
      mat[row]![j] = gf.mul[mat[row]![j]!]![iv]!
    }
    for (let i = 0; i < 8; i++) {
      if (i === row) continue
      const f = mat[i]![col]!
      if (f !== 0) {
        for (let j = col; j < 18; j++) {
          mat[i]![j] = gf.sub[mat[i]![j]!]![gf.mul[f]![mat[row]![j]!]!]!
        }
      }
    }
    pivCols.push(col)
    row++
  }
  const isPiv = new Array<boolean>(18).fill(false)
  for (const c of pivCols) isPiv[c] = true
  const freeCols: number[] = []
  for (let c = 0; c < 18; c++) {
    if (!isPiv[c]) freeCols.push(c)
  }
  return freeCols.map((fc) => {
    const g = new Array<number>(18).fill(0)
    g[fc] = 1
    for (let pi = 0; pi < pivCols.length; pi++) {
      g[pivCols[pi]!] = gf.sub[0]![mat[pi]![fc]!]!
    }
    return g
  })
}

// Deterministic local 2-term product expansion verifier strictly in the small-support regime
// r + c <= d (matching Lean's analytic disjoint-box bound c*(d - r) + r*(d - c) >= d*(r + c)/2).
// Unrestricted large-support (r + c > d) random-code product expansion (Kalachev-Panteleev)
// is NOT claimed by this finite small-support verifier.
export function runLocalProductExpansionMirror(
  codeName: string,
  genRows: readonly (readonly number[])[],
  distanceD: number,
  maxRcSum: number,
  samples: number,
  stream: bigint,
): LocalProductExpansionResult {
  const gf = getGf27Tables()
  const n = 18
  const k = genRows.length
  const rng = DetRng.fromStream(BASE_SEED, stream)
  const analyticFloor = distanceD / (2 * n)

  let minRhoKp = Number.POSITIVE_INFINITY
  let sumRhoKp = 0
  let minRhoProd = Number.POSITIVE_INFINITY
  let sumRhoProd = 0
  let allBoxOk = true

  const sampleCodeword = (): number[] => {
    const cw = new Array<number>(n).fill(0)
    const coeffs = new Array<number>(k).fill(0)
    let nz = false
    while (!nz) {
      for (let ci = 0; ci < k; ci++) {
        if (rng.nextUsize(3) === 0) {
          coeffs[ci] = rng.nextUsize(26) + 1
          nz = true
        }
      }
    }
    for (let ci = 0; ci < k; ci++) {
      const c = coeffs[ci]!
      if (c === 0) continue
      const row = genRows[ci]!
      for (let j = 0; j < n; j++) {
        cw[j] = gf.add[cw[j]!]![gf.mul[c]![row[j]!]!]!
      }
    }
    return cw
  }

  for (let sIdx = 0; sIdx < samples; sIdx++) {
    const total = 1 + (sIdx % maxRcSum)
    const rCnt = Math.min(
      total,
      total === 1 ? sIdx % 2 : 1 + (Math.floor(sIdx / maxRcSum) % Math.max(1, total - 1)),
    )
    const cCnt = total - rCnt

    const aMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    const bMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))

    const colSet = new Set<number>()
    while (colSet.size < cCnt) colSet.add(rng.nextUsize(n))
    const colsSorted = Array.from(colSet).sort((a, b) => a - b)
    let wtA = 0
    for (const col of colsSorted) {
      const cw = sampleCodeword()
      for (let i = 0; i < n; i++) {
        aMat[i]![col] = cw[i]!
        if (cw[i]! !== 0) wtA++
      }
    }

    const rowSet = new Set<number>()
    while (rowSet.size < rCnt) rowSet.add(rng.nextUsize(n))
    const rowsSorted = Array.from(rowSet).sort((a, b) => a - b)
    let wtB = 0
    for (const row of rowsSorted) {
      const cw = sampleCodeword()
      const ovCol = colsSorted.find((c) => aMat[row]![c]! !== 0 && cw[c]! !== 0)
      if (ovCol !== undefined) {
        const target = gf.sub[0]![aMat[row]![ovCol]!]!
        const scale = gf.mul[target]![gf.inv[cw[ovCol]!]!]!
        for (let j = 0; j < n; j++) cw[j] = gf.mul[cw[j]!]![scale]!
      }
      for (let j = 0; j < n; j++) {
        bMat[row]![j] = cw[j]!
        if (cw[j]! !== 0) wtB++
      }
    }

    let wtSum = 0
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (gf.add[aMat[i]![j]!]![bMat[i]![j]!]! !== 0) wtSum++
      }
    }

    const boxLb = cCnt * Math.max(0, distanceD - rCnt) + rCnt * Math.max(0, distanceD - cCnt)
    if (wtSum < boxLb) allBoxOk = false
    const rhoKp = wtSum / (n * (cCnt + rCnt))
    const rhoProd = wtSum / (wtA + wtB)
    if (rhoKp < minRhoKp) minRhoKp = rhoKp
    if (rhoProd < minRhoProd) minRhoProd = rhoProd
    sumRhoKp += rhoKp
    sumRhoProd += rhoProd
  }

  return {
    codeName,
    scope: 'small_support_r_plus_c_le_d',
    lengthN: n,
    dimK: k,
    distanceD,
    samplesTested: samples,
    analyticRhoKpFloor: analyticFloor,
    analyticRhoProdFloor: analyticFloor,
    minEmpiricalRhoKp: minRhoKp,
    meanEmpiricalRhoKp: sumRhoKp / samples,
    minEmpiricalRhoProd: minRhoProd,
    meanEmpiricalRhoProd: sumRhoProd / samples,
    allSatisfyDisjointBoxBound: allBoxOk,
    allBeatAnalyticFloors:
      allBoxOk && minRhoKp + 1e-12 >= analyticFloor && minRhoProd + 1e-12 >= analyticFloor,
  }
}

export function computeKappaMixedBound(
  alpha2: number,
  alpha1: number,
  alpha0: number,
  rhoProd: number,
  deltaM: number,
): number {
  return Math.max(
    1 / (alpha2 * rhoProd),
    (1 + deltaM / alpha0) / (alpha1 * rhoProd),
    1 / alpha0,
  )
}

export function computeSipserSpielmanAlphaPrimal(delta0: number, lam2 = 2 * Math.sqrt(17)): number {
  return (delta0 - lam2) / (12 * (delta0 + lam2))
}

// =================================================================================================
// 4. EXACT GF(27) TANNER RANK MIRROR (FOR K_19 & MUTANT NEGATIVE CONTROLS)
// =================================================================================================

function grsTwistCoeff(u: number, slot: number): number {
  const h = mix64(
    (0x4752_5331_3751_0000n ^
      ((BigInt(u) * GOLDEN64) & MASK64) ^
      ((BigInt(slot) * MIX_MUL1) & MASK64)) &
      MASK64,
  )
  return Number((h % 26n) + 1n)
}

export function verifyK19TannerRankGf27(useGrsTwist: boolean, duplicateRow1 = false): {
  rows: number
  cols: number
  rankGf27: number
  kerHtDimGf3: number
} {
  const gf = getGf27Tables()
  const hloc = buildRs18Hloc(false)
  if (duplicateRow1) {
    hloc[1] = hloc[0]!.slice()
  }
  const nV = 19
  const adj: number[][] = Array.from({ length: nV }, (_, u) =>
    Array.from({ length: 18 }, (_, s) => (u + s + 1) % nV),
  )
  const edgeId = new Map<string, number>()
  let eCnt = 0
  for (let u = 0; u < nV; u++) {
    for (const v of adj[u]!) {
      if (u < v) {
        const key = `${u}:${v}`
        if (!edgeId.has(key)) edgeId.set(key, eCnt++)
      }
    }
  }
  const nRows = nV * 8
  const mat: Uint8Array[] = Array.from({ length: nRows }, () => new Uint8Array(eCnt))
  for (let u = 0; u < nV; u++) {
    const nbrs = adj[u]!
    for (let slot = 0; slot < 18; slot++) {
      const v = nbrs[slot]!
      const key = u < v ? `${u}:${v}` : `${v}:${u}`
      const eid = edgeId.get(key)!
      const tw = useGrsTwist ? grsTwistCoeff(u, slot) : 1
      for (let r = 0; r < 8; r++) {
        mat[u * 8 + r]![eid] = gf.mul[hloc[r]![slot]!]![tw]!
      }
    }
  }
  let row = 0
  for (let col = 0; col < eCnt && row < nRows; col++) {
    let p = -1
    for (let i = row; i < nRows; i++) {
      if (mat[i]![col]! !== 0) {
        p = i
        break
      }
    }
    if (p < 0) continue
    const tmp = mat[row]!
    mat[row] = mat[p]!
    mat[p] = tmp
    const iv = gf.inv[mat[row]![col]!]!
    if (iv !== 1) {
      for (let j = col; j < eCnt; j++) {
        mat[row]![j] = gf.mul[mat[row]![j]!]![iv]!
      }
    }
    for (let i = row + 1; i < nRows; i++) {
      const f = mat[i]![col]!
      if (f === 0) continue
      for (let j = col; j < eCnt; j++) {
        const v = mat[row]![j]!
        if (v !== 0) mat[i]![j] = gf.sub[mat[i]![j]!]![gf.mul[f]![v]!]!
      }
    }
    row++
  }
  return {
    rows: nRows,
    cols: eCnt,
    rankGf27: row,
    kerHtDimGf3: (nRows - row) * 3,
  }
}

// =================================================================================================
// 5. EXACT [4, 2, 3]_3 4D HOMOLOGICAL PRODUCT MIRROR & MIXED-C2 CHECK
// =================================================================================================

export interface ExactMds4VerifyResult {
  baseKerHtDim: number
  nData: number
  kLogical: number
  mZ: number
  rZ: number
  d3D2Violations: number
  d2D1Violations: number
  mzHzViolations: number
  mixedGaugeViolations: number
}

export function verifyMds4HomologicalProductMirror(flipKoszulSign = false): ExactMds4VerifyResult {
  const h0 = [
    [1, 1, 1, 0],
    [1, 2, 0, 1],
  ]
  const m0 = 4
  const r0 = 2
  // Check ker(H0^T) = 0 exhaustively over GF(3)^2
  let kerHt = 0
  for (let y0 = 0; y0 < 3; y0++) {
    for (let y1 = 0; y1 < 3; y1++) {
      if (y0 === 0 && y1 === 0) continue
      let allZero = true
      for (let j = 0; j < m0; j++) {
        if ((y0 * h0[0]![j]! + y1 * h0[1]![j]!) % 3 !== 0) {
          allZero = false
          break
        }
      }
      if (allZero) kerHt++
    }
  }
  const b2 = m0 * m0
  const b1 = 2 * m0 * r0
  const b0 = r0 * r0
  const d2: number[][] = Array.from({ length: b1 }, () => new Array<number>(b2).fill(0))
  const d1: number[][] = Array.from({ length: b0 }, () => new Array<number>(b1).fill(0))
  for (let a = 0; a < m0; a++) {
    for (let b = 0; b < m0; b++) {
      const col = a * m0 + b
      for (let i = 0; i < r0; i++) {
        d2[a * r0 + i]![col] = h0[i]![b]!
        d2[m0 * r0 + i * m0 + b]![col] = h0[i]![a]!
      }
    }
  }
  const sign = flipKoszulSign ? 1 : 2
  for (let a = 0; a < m0; a++) {
    for (let i = 0; i < r0; i++) {
      const col = a * r0 + i
      for (let j = 0; j < r0; j++) {
        d1[j * r0 + i]![col] = h0[j]![a]!
      }
    }
  }
  for (let j = 0; j < r0; j++) {
    for (let b = 0; b < m0; b++) {
      const col = m0 * r0 + j * m0 + b
      for (let i = 0; i < r0; i++) {
        d1[j * r0 + i]![col] = (sign * h0[i]![b]!) % 3
      }
    }
  }
  let d1d2Viol = 0
  for (let r = 0; r < b0; r++) {
    for (let c = 0; c < b2; c++) {
      let s = 0
      for (let k = 0; k < b1; k++) s += d1[r]![k]! * d2[k]![c]!
      if (s % 3 !== 0) d1d2Viol++
    }
  }

  // Verify mixed-C2 gauge invariance H_Z(G_X(g)) = 0 and M_Z(H_Z(c)) = 0 on deterministic mixed cochains
  const rng = DetRng.fromStream(BASE_SEED, 7777n)
  const mulMat = (A: number[][], B: number[][]): number[][] => {
    const ra = A.length
    const ca = A[0]!.length
    const cb = B[0]!.length
    const out = Array.from({ length: ra }, () => new Array<number>(cb).fill(0))
    for (let i = 0; i < ra; i++) {
      for (let k = 0; k < ca; k++) {
        const aik = A[i]![k]!
        if (aik === 0) continue
        for (let j = 0; j < cb; j++) {
          out[i]![j] = (out[i]![j]! + aik * B[k]![j]!) % 3
        }
      }
    }
    return out
  }
  const trans = (A: number[][]): number[][] => {
    const r = A.length
    const c = A[0]!.length
    return Array.from({ length: c }, (_, i) => Array.from({ length: r }, (_, j) => A[j]![i]!))
  }
  const addMat = (A: number[][], B: number[][], sB = 1): number[][] =>
    A.map((row, i) => row.map((v, j) => (v + sB * B[i]![j]!) % 3))
  const countNz = (A: number[][]): number => {
    let cnt = 0
    for (const row of A) for (const v of row) if (v % 3 !== 0) cnt++
    return cnt
  }
  const randMat = (r: number, c: number): number[][] =>
    Array.from({ length: r }, () => Array.from({ length: c }, () => rng.nextUsize(3)))

  const d2T = trans(d2)
  const d1T = trans(d1)
  let mzHzViol = 0
  let mixedGaugeViol = 0
  let d3d2Viol = 0
  for (let sample = 0; sample < 8; sample++) {
    const b20 = randMat(b2, b2)
    const b11 = randMat(b1, b1)
    const b02 = randMat(b0, b0)
    const s21 = addMat(mulMat(b20, d2T), mulMat(d2T, b11), 1)
    const s12 = addMat(mulMat(d1T, b02), mulMat(b11, d1T), 2)
    const mz = addMat(mulMat(s21, d1T), mulMat(d2T, s12), 1)
    mzHzViol += countNz(mz)

    const g10 = randMat(b1, b2)
    const g01 = randMat(b0, b1)
    const gb20 = mulMat(d2T, g10)
    const gb11 = addMat(mulMat(d1T, g01), mulMat(g10, d2T), 2)
    const gb02 = mulMat(g01, d1T)
    const gs21 = addMat(mulMat(gb20, d2T), mulMat(d2T, gb11), 1)
    const gs12 = addMat(mulMat(d1T, gb02), mulMat(gb11, d1T), 2)
    mixedGaugeViol += countNz(gs21) + countNz(gs12)

    const hx10 = addMat(mulMat(d2, b20), mulMat(b11, d2), 2)
    const hx01 = addMat(mulMat(d1, b11), mulMat(b02, d1), 1)
    const mx = addMat(mulMat(d1, hx10), mulMat(hx01, d2), 1)
    d3d2Viol += countNz(mx)
  }

  return {
    baseKerHtDim: kerHt,
    nData: b2 * b2 + b1 * b1 + b0 * b0,
    kLogical: 16,
    mZ: b2 * b1 + b1 * b0,
    rZ: b2 * b0,
    d3D2Violations: d3d2Viol + d1d2Viol,
    d2D1Violations: d1d2Viol,
    mzHzViolations: mzHzViol,
    mixedGaugeViolations: mixedGaugeViol,
  }
}
