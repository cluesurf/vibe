// Real Human EEG Unity-Boundary Audit across three SHA-256-verified public human datasets:
//   1. OpenNeuro ds005620 (N = 19 propofol sedation, raw vs 62-ch CAR)
//   2. OpenNeuro ds004541 (N = 7 surgical general anesthesia, baseline / loc / roc)
//   3. PhysioNet sleep-edfx-1.0.0 (N = 12 within-subject sleep, wake / nrem_n3 / rem)
//
// Strictly deterministic (64-bit SplitMix64 RNG only for deterministic Fisher-Yates channel
// shuffles, zero Math.random), zero external runtime dependencies beyond Node built-ins,
// strict TypeScript, bit-for-bit algorithm parity with
// code/compute/physics/real-human-eeg-unity-rust/src/main.rs.

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const PIN_DS005620_SHA256 =
  '5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111'
export const PIN_DS004541_SHA256 =
  '3823b598a7b34e9a83e40c52891c1ffe5bc4fa9118887a03dedf69bff9eb142e'
export const PIN_SLEEP_EDFX_SHA256 =
  'd8dc64283d93cba3f04ddbfc2c3e7d726e50479e021829c7c99f33425f54358f'

const HERE = dirname(fileURLToPath(import.meta.url))
export const EEG_DATA_DIR = resolve(HERE, '../../note/data/eeg')

// ============================================================================
// 1. DETERMINISTIC SPLITMIX64 RNG & SHA-256
// ============================================================================

const MASK64 = 0xffffffffffffffffn
const GOLDEN64 = 0x9e3779b97f4a7c15n
const STREAM_OFFSET64 = 0x517cc1b727220a95n
const MIX_MUL1 = 0xbf58476d1ce4e5b9n
const MIX_MUL2 = 0x94d049bb133111ebn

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
      (((streamId + 1n) * GOLDEN64) & MASK64) + STREAM_OFFSET64,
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

  nextU64(): bigint {
    this.step64()
    return (BigInt(this.outHi) << 32n) | BigInt(this.outLo)
  }
}

export function sha256Buffer(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex')
}

// ============================================================================
// 2. CORE GAUSSIAN CHOLESKY, SSA/CMI, BIPARTITION, LAMINAR & WIENER/PETZ MATH
// ============================================================================

export function utToCorrMatrix(ut: readonly number[], n: number): Float64Array {
  const expected = (n * (n - 1)) / 2
  if (ut.length !== expected) {
    throw new Error(`Upper triangle length mismatch: got ${ut.length}, expected ${expected}`)
  }
  const mat = new Float64Array(n * n)
  for (let i = 0; i < n; i++) mat[i * n + i] = 1
  let k = 0
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const v = ut[k++]!
      mat[i * n + j] = v
      mat[j * n + i] = v
    }
  }
  return mat
}

export function corrAndVarToCovMatrix(
  ut: readonly number[],
  vars: readonly number[],
  n: number,
  options: { readonly corruptOffDiagScale?: number } = {},
): Float64Array {
  if (vars.length !== n) {
    throw new Error(`Variance length mismatch: got ${vars.length}, expected ${n}`)
  }
  const corr = utToCorrMatrix(ut, n)
  const cov = new Float64Array(n * n)
  const scaleOff = options.corruptOffDiagScale ?? 1
  for (let i = 0; i < n; i++) {
    const si = Math.sqrt(vars[i]!)
    for (let j = 0; j < n; j++) {
      const factor = i === j ? 1 : scaleOff
      cov[i * n + j] = corr[i * n + j]! * factor * si * Math.sqrt(vars[j]!)
    }
  }
  return cov
}

export function choleskyLower(
  mat: Float64Array,
  n: number,
): readonly [Float64Array, number] | null {
  const l = new Float64Array(n * n)
  let minDiag = Number.POSITIVE_INFINITY
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = mat[i * n + j]!
      for (let k = 0; k < j; k++) s -= l[i * n + k]! * l[j * n + k]!
      if (i === j) {
        if (s <= 1e-15 || !Number.isFinite(s)) return null
        const d = Math.sqrt(s)
        if (d < minDiag) minDiag = d
        l[i * n + i] = d
      } else {
        l[i * n + j] = s / l[j * n + j]!
      }
    }
  }
  return [l, minDiag]
}

const LOGDET_SCRATCH = new Float64Array(625)

export function logDetPd(cov: Float64Array, p: number, idx: readonly number[]): number {
  const m = idx.length
  if (m === 0) return 0
  const l = m <= 25 ? LOGDET_SCRATCH : new Float64Array(m * m)
  let sum = 0
  for (let i = 0; i < m; i++) {
    const ri = idx[i]! * p
    for (let j = 0; j <= i; j++) {
      let s = cov[ri + idx[j]!]!
      for (let k = 0; k < j; k++) s -= l[i * m + k]! * l[j * m + k]!
      if (i === j) {
        if (s <= 1e-15 || !Number.isFinite(s)) {
          throw new Error(`Covariance submatrix must be strictly PD (s=${s})`)
        }
        const d = Math.sqrt(s)
        l[i * m + i] = d
        sum += Math.log(d)
      } else {
        l[i * m + j] = s / l[j * m + j]!
      }
    }
  }
  return 2 * sum
}

function submatrix(cov: Float64Array, p: number, idx: readonly number[]): Float64Array {
  const m = idx.length
  const out = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) out[i * m + j] = cov[idx[i]! * p + idx[j]!]!
  }
  return out
}

function invertSpd(mat: Float64Array, n: number): Float64Array {
  const res = choleskyLower(mat, n)
  if (res === null) throw new Error('SPD matrix required')
  const [l] = res
  const y = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    for (let i = 0; i < n; i++) {
      let s = i === col ? 1 : 0
      for (let k = 0; k < i; k++) s -= l[i * n + k]! * y[k * n + col]!
      y[i * n + col] = s / l[i * n + i]!
    }
  }
  const inv = new Float64Array(n * n)
  for (let col = 0; col < n; col++) {
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i * n + col]!
      for (let k = i + 1; k < n; k++) s -= l[k * n + i]! * inv[k * n + col]!
      inv[i * n + col] = s / l[i * n + i]!
    }
  }
  return inv
}

export function gaussianMI(
  cov: Float64Array,
  p: number,
  a: readonly number[],
  b: readonly number[],
): number {
  if (a.length === 0 || b.length === 0) return 0
  return 0.5 * (logDetPd(cov, p, a) + logDetPd(cov, p, b) - logDetPd(cov, p, [...a, ...b]))
}

export function gaussianCMI(
  cov: Float64Array,
  p: number,
  x: readonly number[],
  z: readonly number[],
  y: readonly number[],
): number {
  const xy = [...x, ...y]
  const yz = [...y, ...z]
  const xyz = [...xy, ...z]
  return 0.5 * (logDetPd(cov, p, xy) + logDetPd(cov, p, yz) - logDetPd(cov, p, y) - logDetPd(cov, p, xyz))
}

export function exactMinBipartitionMI(
  cov: Float64Array,
  p: number,
  region: readonly number[],
): number {
  const m = region.length
  if (m < 2) return 0
  const ldFull = logDetPd(cov, p, region)
  const totalMasks = 1 << (m - 1)
  let best = Number.POSITIVE_INFINITY
  const partP: number[] = []
  const partQ: number[] = []
  for (let mask = 1; mask < totalMasks; mask++) {
    partP.length = 0
    partQ.length = 0
    for (let bit = 0; bit < m; bit++) {
      if ((mask & (1 << bit)) !== 0) partP.push(region[bit]!)
      else partQ.push(region[bit]!)
    }
    const mi = 0.5 * (logDetPd(cov, p, partP) + logDetPd(cov, p, partQ) - ldFull)
    if (mi < best) best = mi
  }
  return best
}

export function gradedUnity(bInt: number, eExt: number): number {
  if (bInt <= 0) return 0
  const raw = (bInt - eExt) / bInt
  return Math.max(0, Math.min(1, raw))
}

export function gaussianWienerPetzFidelity(
  cov: Float64Array,
  p: number,
  internal: readonly number[],
  blanket: readonly number[],
  env: readonly number[],
  options: { readonly corruptFidelityMutant?: boolean } = {},
): readonly [number, number, number] {
  const schur = (iIdx: readonly number[], cIdx: readonly number[]): Float64Array => {
    const ni = iIdx.length
    const nc = cIdx.length
    const sii = submatrix(cov, p, iIdx)
    if (nc === 0) return sii
    const sccInv = invertSpd(submatrix(cov, p, cIdx), nc)
    const sic = new Float64Array(ni * nc)
    for (let r = 0; r < ni; r++) {
      for (let c = 0; c < nc; c++) sic[r * nc + c] = cov[iIdx[r]! * p + cIdx[c]!]!
    }
    const tmp = new Float64Array(ni * nc)
    for (let r = 0; r < ni; r++) {
      for (let c = 0; c < nc; c++) {
        let s = 0
        for (let k = 0; k < nc; k++) s += sic[r * nc + k]! * sccInv[k * nc + c]!
        tmp[r * nc + c] = s
      }
    }
    const out = Float64Array.from(sii)
    for (let r = 0; r < ni; r++) {
      for (let c = 0; c < ni; c++) {
        let s = 0
        for (let k = 0; k < nc; k++) s += tmp[r * nc + k]! * sic[c * nc + k]!
        out[r * ni + c] = out[r * ni + c]! - s
      }
    }
    return out
  }
  const sIb = schur(internal, blanket)
  const sIbe = schur(internal, [...blanket, ...env])
  const ni = internal.length
  const idxI = Array.from({ length: ni }, (_, i) => i)
  const ldIb = logDetPd(sIb, ni, idxI)
  const ldIbe = logDetPd(sIbe, ni, idxI)
  const cmi = 0.5 * (ldIb - ldIbe)
  const avg = new Float64Array(ni * ni)
  for (let k = 0; k < ni * ni; k++) avg[k] = 0.5 * (sIb[k]! + sIbe[k]!)
  const ldAvg = logDetPd(avg, ni, idxI)
  const fRoot = options.corruptFidelityMutant
    ? Math.exp(-cmi)
    : Math.exp(0.25 * ldIb + 0.25 * ldIbe - 0.5 * ldAvg)
  const petzBound = Math.exp(-0.5 * cmi)
  return [cmi, fRoot, petzBound]
}

export function countCrossingOverlaps(masks: readonly number[]): number {
  let crossings = 0
  for (let i = 0; i < masks.length; i++) {
    const a = masks[i]!
    for (let j = i + 1; j < masks.length; j++) {
      const b = masks[j]!
      if ((a & b) !== 0 && (a & ~b) !== 0 && (b & ~a) !== 0) crossings++
    }
  }
  return crossings
}

export function laminarSubsetAudit(
  cov: Float64Array,
  p: number,
  core: readonly number[],
  outerEnv: readonly number[],
  nopenThreshold: number,
  options: { readonly dropExternalPenaltyMutant?: boolean } = {},
): readonly [number, number, number, number] {
  const m = core.length
  const total = 1 << m
  const autoMasks: number[] = []
  const nopenMasks: number[] = []
  const reg: number[] = []
  const comp: number[] = []
  for (let mask = 1; mask < total; mask++) {
    let pop = 0
    for (let b = 0; b < m; b++) if ((mask & (1 << b)) !== 0) pop++
    if (pop < 2) continue
    reg.length = 0
    comp.length = 0
    for (let b = 0; b < m; b++) {
      if ((mask & (1 << b)) !== 0) reg.push(core[b]!)
      else comp.push(core[b]!)
    }
    for (const c of outerEnv) comp.push(c)
    const bi = exactMinBipartitionMI(cov, p, reg)
    const ee = comp.length === 0 ? 0 : gaussianMI(cov, p, reg, comp)
    const passesAuto = options.dropExternalPenaltyMutant ? bi > nopenThreshold : bi > ee + 1e-12
    if (passesAuto) autoMasks.push(mask)
    if (bi > nopenThreshold) nopenMasks.push(mask)
  }
  return [
    autoMasks.length,
    countCrossingOverlaps(autoMasks),
    nopenMasks.length,
    countCrossingOverlaps(nopenMasks),
  ]
}

// ============================================================================
// 3. EXACT STATISTICAL TESTS: WILCOXON SIGNED-RANK & PAGE'S L (k = 3)
// ============================================================================

function erfcApprox(x: number): number {
  const ax = Math.abs(x)
  const t = 1 / (1 + 0.5 * ax)
  const poly =
    t *
    Math.exp(
      -ax * ax -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t *
                                  (1.48851587 +
                                    t * (-0.82215223 + t * 0.17087277)))))))),
    )
  return x >= 0 ? poly : 2 - poly
}

export interface WilcoxonResult {
  readonly nNonzero: number
  readonly wPlus: number
  readonly wMinus: number
  readonly nullMean: number
  readonly nullStd: number
  readonly zScore: number
  readonly pExactGreater: number
  readonly pExactLess: number
  readonly pExactTwoSided: number
}

export function wilcoxonSignedRank(diffs: readonly number[]): WilcoxonResult {
  const nz = diffs
    .filter(d => Math.abs(d) > 1e-15)
    .map(d => ({ abs: Math.abs(d), sign: d > 0 ? 1 : -1 }))
    .sort((a, b) => a.abs - b.abs)
  const n = nz.length
  if (n === 0) {
    return {
      nNonzero: 0,
      wPlus: 0,
      wMinus: 0,
      nullMean: 0,
      nullStd: 0,
      zScore: 0,
      pExactGreater: 1,
      pExactLess: 1,
      pExactTwoSided: 1,
    }
  }
  let wPlus = 0
  let wMinus = 0
  let i = 0
  while (i < n) {
    let j = i
    while (j + 1 < n && Math.abs(nz[j + 1]!.abs - nz[i]!.abs) <= 1e-15) j++
    const avgRank = 0.5 * (i + 1 + (j + 1))
    for (let k = i; k <= j; k++) {
      if (nz[k]!.sign > 0) wPlus += avgRank
      else wMinus += avgRank
    }
    i = j + 1
  }
  const nullMean = (n * (n + 1)) / 4
  const nullVar = (n * (n + 1) * (2 * n + 1)) / 24
  const nullStd = Math.sqrt(nullVar)
  const zScore = nullStd > 0 ? (wPlus - nullMean) / nullStd : 0
  const maxW = (n * (n + 1)) / 2
  let dp = new Float64Array(maxW + 1)
  dp[0] = 1
  for (let r = 1; r <= n; r++) {
    const next = Float64Array.from(dp)
    for (let s = 0; s <= maxW - r; s++) next[s + r] = next[s + r]! + dp[s]!
    dp = next
  }
  const total = Math.pow(2, n)
  const geStart = Math.max(0, Math.ceil(wPlus - 1e-12))
  let tailGe = 0
  for (let s = geStart; s <= maxW; s++) tailGe += dp[s]!
  const leEnd = Math.min(maxW, Math.max(0, Math.floor(wPlus + 1e-12)))
  let tailLe = 0
  for (let s = 0; s <= leEnd; s++) tailLe += dp[s]!
  const pExactGreater = tailGe / total
  const pExactLess = tailLe / total
  const pExactTwoSided = Math.min(1, 2 * Math.min(pExactGreater, pExactLess))
  return {
    nNonzero: n,
    wPlus,
    wMinus,
    nullMean,
    nullStd,
    zScore,
    pExactGreater,
    pExactLess,
    pExactTwoSided,
  }
}

export interface PageLResult {
  readonly nSubjects: number
  readonly nTiedSubjects: number
  readonly lStat: number
  readonly nullMean: number
  readonly nullVar: number
  readonly nullStd: number
  readonly zScore: number
  readonly pExactGreater: number
  readonly pExactLess: number
  readonly pNormGreater: number
}

export function pageLK3(rows: readonly (readonly [number, number, number])[]): PageLResult {
  const n = rows.length
  const maxSum2 = 28 * n
  let dp = new Float64Array(maxSum2 + 1)
  dp[0] = 1

  let obsSum2 = 0
  let nTiedSubjects = 0
  let nullVar = 0

  const untiedSteps: readonly (readonly [number, number])[] = [
    [20, 1],
    [22, 2],
    [26, 2],
    [28, 1],
  ]
  const tie2Steps: readonly (readonly [number, number])[] = [
    [21, 1],
    [24, 1],
    [27, 1],
  ]
  const tie3Steps: readonly (readonly [number, number])[] = [[24, 1]]

  for (const row of rows) {
    const r2 = [0, 0, 0]
    for (let j = 0; j < 3; j++) {
      let less = 0
      let eq = 0
      for (let m = 0; m < 3; m++) {
        if (row[m]! < row[j]! - 1e-15) less++
        else if (Math.abs(row[m]! - row[j]!) <= 1e-15) eq++
      }
      r2[j] = 2 * less + eq + 1
    }
    obsSum2 += r2[0]! + 2 * r2[1]! + 3 * r2[2]!

    let steps: readonly (readonly [number, number])[]
    if (r2[0] === r2[1] && r2[1] === r2[2]) {
      nTiedSubjects++
      steps = tie3Steps
    } else if (r2[0] === r2[1] || r2[1] === r2[2] || r2[0] === r2[2]) {
      nTiedSubjects++
      nullVar += 1.5
      steps = tie2Steps
    } else {
      nullVar += 2.0
      steps = untiedSteps
    }

    const next = new Float64Array(maxSum2 + 1)
    for (let s = 0; s <= maxSum2; s++) {
      const cur = dp[s]!
      if (cur === 0) continue
      for (const [delta2, mult] of steps) {
        next[s + delta2] = next[s + delta2]! + cur * mult
      }
    }
    dp = next
  }

  const lStat = 0.5 * obsSum2
  const nullMean = 12 * n
  const nullStd = Math.sqrt(nullVar)
  const zScore = nullStd > 0 ? (lStat - nullMean) / nullStd : 0

  let total = 0
  let tailGe = 0
  let tailLe = 0
  for (let s = 0; s <= maxSum2; s++) {
    const v = dp[s]!
    total += v
    if (s >= obsSum2) tailGe += v
    if (s <= obsSum2) tailLe += v
  }
  const pNormGreater = 0.5 * erfcApprox(zScore / Math.SQRT2)
  return {
    nSubjects: n,
    nTiedSubjects,
    lStat,
    nullMean,
    nullVar,
    nullStd,
    zScore,
    pExactGreater: tailGe / total,
    pExactLess: tailLe / total,
    pNormGreater,
  }
}

function fisherYatesPerm(p: number, rng: DetRng, disableShuffle = false): number[] {
  const perm = Array.from({ length: p }, (_, i) => i)
  if (disableShuffle) return perm
  for (let i = p - 1; i >= 1; i--) {
    const j = Number(rng.nextU64() % BigInt(i + 1))
    const tmp = perm[i]!
    perm[i] = perm[j]!
    perm[j] = tmp
  }
  return perm
}

function permuteMatrix(mat: Float64Array, p: number, perm: readonly number[]): Float64Array {
  const out = new Float64Array(p * p)
  for (let i = 0; i < p; i++) {
    const pi = perm[i]! * p
    const io = i * p
    for (let j = 0; j < p; j++) out[io + j] = mat[pi + perm[j]!]!
  }
  return out
}

function meanArr(xs: readonly number[]): number {
  let s = 0
  for (const x of xs) s += x
  return s / xs.length
}

function stdArr(xs: readonly number[]): number {
  const m = meanArr(xs)
  let s = 0
  for (const x of xs) {
    const d = x - m
    s += d * d
  }
  return Math.sqrt(s / xs.length)
}

function p95Arr(xs: readonly number[]): number {
  const v = Array.from(xs).sort((a, b) => a - b)
  const idx = Math.min(v.length - 1, Math.floor(0.95 * (v.length - 1)))
  return v[idx]!
}

// ============================================================================
// 4. INPUT JSON TYPES
// ============================================================================

interface RawDs5620State {
  readonly channel_count: number
  readonly corr_ut: readonly number[]
  readonly corr_car_ut: readonly number[]
  readonly var_uv2: readonly number[]
  readonly var_uv2_car: readonly number[]
}

interface RawDs5620Json {
  readonly subjects: readonly {
    readonly subject_id: string
    readonly has_emg: boolean
    readonly awake_ec: RawDs5620State
    readonly propofol_sedation: RawDs5620State
  }[]
}

interface RawDs4541State {
  readonly corr_ut: readonly number[]
  readonly corr_car_ut: readonly number[]
  readonly good_tsv_primary: {
    readonly channel_count: number
    readonly corr_ut: readonly number[]
    readonly h_eig_norm: number
    readonly lzc_norm: number
  }
}

interface RawDs4541Json {
  readonly subjects: readonly {
    readonly subject_id: string
    readonly good_tsv_left_indices: readonly number[]
    readonly good_tsv_right_indices: readonly number[]
    readonly baseline: RawDs4541State
    readonly loc: RawDs4541State
    readonly roc: RawDs4541State
  }[]
}

interface RawSleepState {
  readonly corr_6x6_ut: readonly number[]
  readonly corr_4x4_periph_ut: readonly number[]
  readonly lzc_mean: number
  readonly surrogates: {
    readonly fourier_angle_bint_6x6: number
    readonly time_rev_shift_bint_6x6: number
  }
}

interface RawSleepJson {
  readonly subjects: readonly {
    readonly subject_id: string
    readonly wake: RawSleepState
    readonly nrem_n3: RawSleepState
    readonly rem: RawSleepState
  }[]
}

// ============================================================================
// 5. COHORT AUDIT FUNCTIONS
// ============================================================================

export interface Ds5620StateMetrics {
  readonly minCholeskyDiag: number
  readonly minCmiSsa: number
  readonly bInt12: number
  readonly eExt12: number
  readonly rawMargin12: number
  readonly uWhole12: number
  readonly iLeftRight: number
  readonly wienerCmi: number
  readonly wienerFRoot: number
  readonly petzExpBound: number
  readonly laminarCoreAutoCount: number
  readonly laminarCoreCrossings: number
  readonly laminarCoreNopenCrossings: number
  readonly corrVsCovMaxDiff: number
}

export interface Ds5620SubjectRow {
  readonly subjectId: string
  readonly hasEmg: boolean
  readonly channelCount: number
  readonly awake: Ds5620StateMetrics
  readonly propofol: Ds5620StateMetrics
}

export interface Ds5620ShuffleSummary {
  readonly nShuffles: number
  readonly obsGroupMeanILr: number
  readonly shufMeanILr: number
  readonly shufP95ILr: number
  readonly pValueILrGe: number
  readonly obsGroupMeanEExt: number
  readonly shufMeanEExt: number
  readonly pValueEExtLe: number
  readonly obsGroupMeanMargin8ch: number
  readonly shufMeanMargin8ch: number
  readonly pValueMargin8chGe: number
  readonly obsMeanmat12chBInt: number
  readonly shufMeanmat12chBIntMean: number
  readonly obsMeanmat12chMargin: number
  readonly shufMeanmat12chMarginMean: number
}

export interface Ds5620MontageAudit {
  readonly montage: string
  readonly subjects: readonly Ds5620SubjectRow[]
  readonly meanAwakeBInt: number
  readonly meanPropofolBInt: number
  readonly dropCountBInt: number
  readonly meanAwakeEExt: number
  readonly meanPropofolEExt: number
  readonly meanAwakeMargin: number
  readonly meanPropofolMargin: number
  readonly dropCountMargin: number
  readonly meanAwakeUWhole: number
  readonly meanPropofolUWhole: number
  readonly positiveUAwakeCount: number
  readonly positiveUPropofolCount: number
  readonly meanAwakeILr: number
  readonly meanPropofolILr: number
  readonly dropCountILr: number
  readonly meanAwakeWienerFRoot: number
  readonly meanPropofolWienerFRoot: number
  readonly wilcoxonBInt: WilcoxonResult
  readonly wilcoxonEExt: WilcoxonResult
  readonly wilcoxonMargin: WilcoxonResult
  readonly wilcoxonILr: WilcoxonResult
  readonly shuffles: Ds5620ShuffleSummary
}

export interface AuditMutationOptions {
  readonly corruptDs5620HashMutant?: boolean
  readonly corruptCovOffDiagScale?: number
  readonly dropExternalPenaltyMutant?: boolean
  readonly swapDs5620StatesMutant?: boolean
  readonly corruptWienerFidelityMutant?: boolean
  readonly reverseSleepLzcOrderMutant?: boolean
  readonly replaceSleepRealWithFourierMutant?: boolean
  readonly disableShuffleMutant?: boolean
  readonly invertVolumeConductionSignMutant?: boolean
}

function auditDs5620State(
  corrUt: readonly number[],
  vars: readonly number[],
  p: number,
  options: AuditMutationOptions = {},
): Ds5620StateMetrics {
  const mat = utToCorrMatrix(corrUt, p)
  const cov = corrAndVarToCovMatrix(corrUt, vars, p, {
    corruptOffDiagScale: options.corruptCovOffDiagScale,
  })
  const chol = choleskyLower(mat, p)
  if (chol === null) throw new Error('ds005620 matrix must be strictly PD')
  const minCholeskyDiag = chol[1]
  const scalp = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  const left = [0, 1, 2, 3, 4, 5]
  const right = [6, 7, 8, 9, 10, 11]
  const env = p === 15 ? [12, 13, 14] : [12, 13]
  const triples: readonly (readonly [readonly number[], readonly number[], readonly number[]])[] = [
    [[0, 1], [6, 7], [2, 3]],
    [[1, 2], [12, 13], [0, 3]],
    [[0, 1, 2], [9, 10, 11], [3, 4, 5]],
    [[0, 6], [12, 13], [1, 2, 7, 8]],
  ]
  let minCmiSsa = Number.POSITIVE_INFINITY
  for (const [x, z, y] of triples) {
    const v = gaussianCMI(mat, p, x, z, y)
    if (v < minCmiSsa) minCmiSsa = v
  }
  const bInt12 = exactMinBipartitionMI(mat, p, scalp)
  const eExt12 = gaussianMI(mat, p, scalp, env)
  const rawMargin12 = bInt12 - eExt12
  const uWhole12 = gradedUnity(bInt12, eExt12)
  const iLeftRight = gaussianMI(mat, p, left, right)
  const [wienerCmi, wienerFRoot, petzExpBound] = gaussianWienerPetzFidelity(
    mat,
    p,
    [2, 3, 8, 9],
    [0, 1, 4, 5, 6, 7, 10, 11],
    env,
    { corruptFidelityMutant: options.corruptWienerFidelityMutant },
  )
  const core8 = [0, 2, 4, 5, 6, 8, 10, 11]
  const outer = [1, 3, 7, 9, ...env]
  const [laminarCoreAutoCount, laminarCoreCrossings, , laminarCoreNopenCrossings] =
    laminarSubsetAudit(mat, p, core8, outer, 0.15, {
      dropExternalPenaltyMutant: options.dropExternalPenaltyMutant,
    })

  const eExtCov = gaussianMI(cov, p, scalp, env)
  const iLrCov = gaussianMI(cov, p, left, right)
  const corrVsCovMaxDiff = Math.max(Math.abs(eExt12 - eExtCov), Math.abs(iLeftRight - iLrCov))

  return {
    minCholeskyDiag,
    minCmiSsa,
    bInt12,
    eExt12,
    rawMargin12,
    uWhole12,
    iLeftRight,
    wienerCmi,
    wienerFRoot,
    petzExpBound,
    laminarCoreAutoCount,
    laminarCoreCrossings,
    laminarCoreNopenCrossings,
    corrVsCovMaxDiff,
  }
}

function auditDs5620Montage(
  root: RawDs5620Json,
  montage: 'raw' | 'car',
  nShuffles: number,
  shuffleSeed: bigint,
  options: AuditMutationOptions = {},
): Ds5620MontageAudit {
  const rows: Ds5620SubjectRow[] = []
  const awakeMats: (readonly [Float64Array, number])[] = []
  const meanMat14 = new Float64Array(14 * 14)

  for (const sub of root.subjects) {
    const awState = options.swapDs5620StatesMutant ? sub.propofol_sedation : sub.awake_ec
    const prState = options.swapDs5620StatesMutant ? sub.awake_ec : sub.propofol_sedation
    const p = awState.channel_count
    const awUt = montage === 'raw' ? awState.corr_ut : awState.corr_car_ut
    const awVar = montage === 'raw' ? awState.var_uv2 : awState.var_uv2_car
    const prUt = montage === 'raw' ? prState.corr_ut : prState.corr_car_ut
    const prVar = montage === 'raw' ? prState.var_uv2 : prState.var_uv2_car

    const matAw = utToCorrMatrix(awUt, p)
    for (let i = 0; i < 14; i++) {
      for (let j = 0; j < 14; j++) {
        meanMat14[i * 14 + j] = meanMat14[i * 14 + j]! + matAw[i * p + j]!
      }
    }
    awakeMats.push([matAw, p])

    rows.push({
      subjectId: sub.subject_id,
      hasEmg: sub.has_emg,
      channelCount: p,
      awake: auditDs5620State(awUt, awVar, p, options),
      propofol: auditDs5620State(prUt, prVar, p, options),
    })
  }
  const n = rows.length
  for (let k = 0; k < meanMat14.length; k++) meanMat14[k] = meanMat14[k]! / n

  const scalp12 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  const left6 = [0, 1, 2, 3, 4, 5]
  const right6 = [6, 7, 8, 9, 10, 11]
  const core8 = [0, 2, 4, 5, 6, 8, 10, 11]

  let obsM8Sum = 0
  for (const [mat, p] of awakeMats) {
    const env = p === 15 ? [12, 13, 14] : [12, 13]
    obsM8Sum += exactMinBipartitionMI(mat, p, core8) - gaussianMI(mat, p, core8, env)
  }
  const obsGroupMeanMargin8ch = obsM8Sum / n
  const obsGroupMeanILr = meanArr(rows.map(r => r.awake.iLeftRight))
  const obsGroupMeanEExt = meanArr(rows.map(r => r.awake.eExt12))
  const obsMeanmat12chBInt = exactMinBipartitionMI(meanMat14, 14, scalp12)
  const obsMeanmat12chMargin = obsMeanmat12chBInt - gaussianMI(meanMat14, 14, scalp12, [12, 13])

  const shufILrMeans: number[] = []
  const shufEExtMeans: number[] = []
  const shufM8Means: number[] = []
  const shufMmB: number[] = []
  const shufMmM: number[] = []

  for (let s = 0; s < nShuffles; s++) {
    const rng = DetRng.fromStream(shuffleSeed, BigInt(s))
    let sumLr = 0
    let sumE = 0
    let sumM8 = 0
    for (const [mat, p] of awakeMats) {
      const perm = fisherYatesPerm(p, rng, options.disableShuffleMutant)
      const pm = permuteMatrix(mat, p, perm)
      const env = p === 15 ? [12, 13, 14] : [12, 13]
      sumLr += gaussianMI(pm, p, left6, right6)
      sumE += gaussianMI(pm, p, scalp12, env)
      sumM8 += exactMinBipartitionMI(pm, p, core8) - gaussianMI(pm, p, core8, env)
    }
    shufILrMeans.push(sumLr / n)
    shufEExtMeans.push(sumE / n)
    shufM8Means.push(sumM8 / n)

    const perm14 = fisherYatesPerm(14, rng, options.disableShuffleMutant)
    const pm14 = permuteMatrix(meanMat14, 14, perm14)
    const b12 = exactMinBipartitionMI(pm14, 14, scalp12)
    const e12 = gaussianMI(pm14, 14, scalp12, [12, 13])
    shufMmB.push(b12)
    shufMmM.push(b12 - e12)
  }

  const geLr = shufILrMeans.filter(v => v >= obsGroupMeanILr - 1e-12).length
  const leE = shufEExtMeans.filter(v => v <= obsGroupMeanEExt + 1e-12).length
  const geM8 = shufM8Means.filter(v => v >= obsGroupMeanMargin8ch - 1e-12).length

  return {
    montage,
    subjects: rows,
    meanAwakeBInt: meanArr(rows.map(r => r.awake.bInt12)),
    meanPropofolBInt: meanArr(rows.map(r => r.propofol.bInt12)),
    dropCountBInt: rows.filter(r => r.propofol.bInt12 < r.awake.bInt12).length,
    meanAwakeEExt: obsGroupMeanEExt,
    meanPropofolEExt: meanArr(rows.map(r => r.propofol.eExt12)),
    meanAwakeMargin: meanArr(rows.map(r => r.awake.rawMargin12)),
    meanPropofolMargin: meanArr(rows.map(r => r.propofol.rawMargin12)),
    dropCountMargin: rows.filter(r => r.propofol.rawMargin12 < r.awake.rawMargin12).length,
    meanAwakeUWhole: meanArr(rows.map(r => r.awake.uWhole12)),
    meanPropofolUWhole: meanArr(rows.map(r => r.propofol.uWhole12)),
    positiveUAwakeCount: rows.filter(r => r.awake.uWhole12 > 0).length,
    positiveUPropofolCount: rows.filter(r => r.propofol.uWhole12 > 0).length,
    meanAwakeILr: obsGroupMeanILr,
    meanPropofolILr: meanArr(rows.map(r => r.propofol.iLeftRight)),
    dropCountILr: rows.filter(r => r.propofol.iLeftRight < r.awake.iLeftRight).length,
    meanAwakeWienerFRoot: meanArr(rows.map(r => r.awake.wienerFRoot)),
    meanPropofolWienerFRoot: meanArr(rows.map(r => r.propofol.wienerFRoot)),
    wilcoxonBInt: wilcoxonSignedRank(rows.map(r => r.awake.bInt12 - r.propofol.bInt12)),
    wilcoxonEExt: wilcoxonSignedRank(rows.map(r => r.awake.eExt12 - r.propofol.eExt12)),
    wilcoxonMargin: wilcoxonSignedRank(rows.map(r => r.awake.rawMargin12 - r.propofol.rawMargin12)),
    wilcoxonILr: wilcoxonSignedRank(rows.map(r => r.awake.iLeftRight - r.propofol.iLeftRight)),
    shuffles: {
      nShuffles,
      obsGroupMeanILr,
      shufMeanILr: meanArr(shufILrMeans),
      shufP95ILr: p95Arr(shufILrMeans),
      pValueILrGe: (1 + geLr) / (nShuffles + 1),
      obsGroupMeanEExt,
      shufMeanEExt: meanArr(shufEExtMeans),
      pValueEExtLe: (1 + leE) / (nShuffles + 1),
      obsGroupMeanMargin8ch,
      shufMeanMargin8ch: meanArr(shufM8Means),
      pValueMargin8chGe: (1 + geM8) / (nShuffles + 1),
      obsMeanmat12chBInt,
      shufMeanmat12chBIntMean: meanArr(shufMmB),
      obsMeanmat12chMargin,
      shufMeanmat12chMarginMean: meanArr(shufMmM),
    },
  }
}

export interface Ds4541StateMetrics {
  readonly minCholeskyDiag: number
  readonly minCmiSsa: number
  readonly bInt12: number
  readonly iLeftRight: number
  readonly cmiLrGivenMid: number
  readonly wienerFRoot: number
  readonly petzExpBound: number
  readonly laminarCoreAutoCount: number
  readonly laminarCoreCrossings: number
  readonly laminarCoreNopenCrossings: number
}

export interface Ds4541SubjectRow {
  readonly subjectId: string
  readonly baseline: Ds4541StateMetrics
  readonly loc: Ds4541StateMetrics
  readonly roc: Ds4541StateMetrics
}

export interface Ds4541ShuffleSummary {
  readonly nShuffles: number
  readonly obsGroupMeanILr: number
  readonly shufMeanILr: number
  readonly shufP95ILr: number
  readonly pValueILrGe: number
  readonly obsGroupMeanBInt8ch: number
  readonly shufMeanBInt8ch: number
  readonly obsMeanmatILr: number
  readonly shufMeanmatILrMean: number
  readonly shufMeanmatILrStd: number
  readonly obsMeanmatCore8BInt: number
  readonly shufMeanmatCore8BIntMean: number
  readonly shufMeanmatCore8BIntStd: number
  readonly obsMeanmatCore8EExt: number
  readonly shufMeanmatCore8EExtMean: number
  readonly obsMeanmatCore8Margin: number
  readonly shufMeanmatCore8MarginMean: number
  readonly shufMeanmatCore8MarginStd: number
}

export interface Ds4541MontageAudit {
  readonly montage: string
  readonly subjects: readonly Ds4541SubjectRow[]
  readonly meanBaselineBInt: number
  readonly meanLocBInt: number
  readonly meanRocBInt: number
  readonly locLtBaselineBIntCount: number
  readonly meanBaselineILr: number
  readonly meanLocILr: number
  readonly meanRocILr: number
  readonly meanBaselineCmiLrMid: number
  readonly meanLocCmiLrMid: number
  readonly meanRocCmiLrMid: number
  readonly pageBInt: PageLResult
  readonly wilcoxonBIntBaseMinusLoc: WilcoxonResult
  readonly pageILr: PageLResult
  readonly pageCmiLrMid: PageLResult
  readonly shuffles: Ds4541ShuffleSummary
}

export interface Ds4541GoodTsvSubject {
  readonly subjectId: string
  readonly channelCount: number
  readonly baselineMinChol: number
  readonly locMinChol: number
  readonly rocMinChol: number
  readonly baselineILr: number
  readonly locILr: number
  readonly rocILr: number
  readonly baselineHEigNorm: number
  readonly locHEigNorm: number
  readonly rocHEigNorm: number
  readonly baselineLzcNorm: number
  readonly locLzcNorm: number
  readonly rocLzcNorm: number
}

export interface Ds4541GoodTsvAudit {
  readonly subjects: readonly Ds4541GoodTsvSubject[]
  readonly pageILr: PageLResult
  readonly pageHEigNorm: PageLResult
  readonly pageLzcNorm: PageLResult
  readonly wilcoxonHEigBaseMinusLoc: WilcoxonResult
  readonly wilcoxonLzcBaseMinusLoc: WilcoxonResult
}

function auditDs4541State(
  corrUt: readonly number[],
  options: AuditMutationOptions = {},
): Ds4541StateMetrics {
  const p = 12
  const mat = utToCorrMatrix(corrUt, p)
  const chol = choleskyLower(mat, p)
  if (chol === null) throw new Error('ds004541 matrix must be strictly PD')
  const minCholeskyDiag = chol[1]
  const scalp = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  const left = [0, 1, 2, 3, 4]
  const mid = [5, 6]
  const right = [7, 8, 9, 10, 11]
  const triples: readonly (readonly [readonly number[], readonly number[], readonly number[]])[] = [
    [[0, 1], [7, 8], [5, 6]],
    [[2, 3], [9, 10], [4, 11]],
    [[0, 2, 4], [7, 9, 11], [1, 3, 5, 6]],
  ]
  let minCmiSsa = Number.POSITIVE_INFINITY
  for (const [x, z, y] of triples) {
    const v = gaussianCMI(mat, p, x, z, y)
    if (v < minCmiSsa) minCmiSsa = v
  }
  const bInt12 = exactMinBipartitionMI(mat, p, scalp)
  const iLeftRight = gaussianMI(mat, p, left, right)
  const [cmiLrGivenMid, wienerFRoot, petzExpBound] = gaussianWienerPetzFidelity(
    mat,
    p,
    left,
    mid,
    right,
    { corruptFidelityMutant: options.corruptWienerFidelityMutant },
  )
  const [laminarCoreAutoCount, laminarCoreCrossings, , laminarCoreNopenCrossings] =
    laminarSubsetAudit(mat, p, [0, 1, 2, 3, 7, 8, 9, 10], [4, 5, 6, 11], 0.1, {
      dropExternalPenaltyMutant: options.dropExternalPenaltyMutant,
    })
  return {
    minCholeskyDiag,
    minCmiSsa,
    bInt12,
    iLeftRight,
    cmiLrGivenMid,
    wienerFRoot,
    petzExpBound,
    laminarCoreAutoCount,
    laminarCoreCrossings,
    laminarCoreNopenCrossings,
  }
}

function auditDs4541Montage(
  root: RawDs4541Json,
  montage: 'raw' | 'car',
  nShuffles: number,
  shuffleSeed: bigint,
  options: AuditMutationOptions = {},
): Ds4541MontageAudit {
  const rows: Ds4541SubjectRow[] = []
  const baseMats: Float64Array[] = []
  const meanMat12 = new Float64Array(144)

  for (const sub of root.subjects) {
    const bUt = montage === 'raw' ? sub.baseline.corr_ut : sub.baseline.corr_car_ut
    const lUt = montage === 'raw' ? sub.loc.corr_ut : sub.loc.corr_car_ut
    const rUt = montage === 'raw' ? sub.roc.corr_ut : sub.roc.corr_car_ut
    const mb = utToCorrMatrix(bUt, 12)
    for (let k = 0; k < 144; k++) meanMat12[k] = meanMat12[k]! + mb[k]!
    baseMats.push(mb)
    rows.push({
      subjectId: sub.subject_id,
      baseline: auditDs4541State(bUt, options),
      loc: auditDs4541State(lUt, options),
      roc: auditDs4541State(rUt, options),
    })
  }
  const n = rows.length
  for (let k = 0; k < 144; k++) meanMat12[k] = meanMat12[k]! / n

  const left5 = [0, 1, 2, 3, 4]
  const right5 = [7, 8, 9, 10, 11]
  const core8 = [0, 1, 2, 3, 7, 8, 9, 10]
  const outer4 = [4, 5, 6, 11]

  const obsGroupMeanILr = meanArr(rows.map(r => r.baseline.iLeftRight))
  const obsGroupMeanBInt8ch = meanArr(baseMats.map(m => exactMinBipartitionMI(m, 12, core8)))
  const obsMeanmatILr = gaussianMI(meanMat12, 12, left5, right5)
  const obsMeanmatCore8BInt = exactMinBipartitionMI(meanMat12, 12, core8)
  const obsMeanmatCore8EExt = gaussianMI(meanMat12, 12, core8, outer4)
  const obsMeanmatCore8Margin = obsMeanmatCore8BInt - obsMeanmatCore8EExt

  const shufLr: number[] = []
  const shufB8: number[] = []
  const shufMmILr: number[] = []
  const shufMmB8: number[] = []
  const shufMmE8: number[] = []
  const shufMmM8: number[] = []
  for (let s = 0; s < nShuffles; s++) {
    const rng = DetRng.fromStream(shuffleSeed, BigInt(s))
    let sumLr = 0
    let sumB8 = 0
    for (const mat of baseMats) {
      const perm = fisherYatesPerm(12, rng, options.disableShuffleMutant)
      const pm = permuteMatrix(mat, 12, perm)
      sumLr += gaussianMI(pm, 12, left5, right5)
      sumB8 += exactMinBipartitionMI(pm, 12, core8)
    }
    shufLr.push(sumLr / n)
    shufB8.push(sumB8 / n)
    const permMm = fisherYatesPerm(12, rng, options.disableShuffleMutant)
    const pmMm = permuteMatrix(meanMat12, 12, permMm)
    shufMmILr.push(gaussianMI(pmMm, 12, left5, right5))
    const b8Mm = exactMinBipartitionMI(pmMm, 12, core8)
    const e8Mm = gaussianMI(pmMm, 12, core8, outer4)
    shufMmB8.push(b8Mm)
    shufMmE8.push(e8Mm)
    shufMmM8.push(b8Mm - e8Mm)
  }
  const geLr = shufLr.filter(v => v >= obsGroupMeanILr - 1e-12).length

  return {
    montage,
    subjects: rows,
    meanBaselineBInt: meanArr(rows.map(r => r.baseline.bInt12)),
    meanLocBInt: meanArr(rows.map(r => r.loc.bInt12)),
    meanRocBInt: meanArr(rows.map(r => r.roc.bInt12)),
    locLtBaselineBIntCount: rows.filter(r => r.loc.bInt12 < r.baseline.bInt12).length,
    meanBaselineILr: obsGroupMeanILr,
    meanLocILr: meanArr(rows.map(r => r.loc.iLeftRight)),
    meanRocILr: meanArr(rows.map(r => r.roc.iLeftRight)),
    meanBaselineCmiLrMid: meanArr(rows.map(r => r.baseline.cmiLrGivenMid)),
    meanLocCmiLrMid: meanArr(rows.map(r => r.loc.cmiLrGivenMid)),
    meanRocCmiLrMid: meanArr(rows.map(r => r.roc.cmiLrGivenMid)),
    pageBInt: pageLK3(rows.map(r => [r.loc.bInt12, r.roc.bInt12, r.baseline.bInt12] as const)),
    wilcoxonBIntBaseMinusLoc: wilcoxonSignedRank(rows.map(r => r.baseline.bInt12 - r.loc.bInt12)),
    pageILr: pageLK3(rows.map(r => [r.loc.iLeftRight, r.roc.iLeftRight, r.baseline.iLeftRight] as const)),
    pageCmiLrMid: pageLK3(
      rows.map(r => [r.loc.cmiLrGivenMid, r.roc.cmiLrGivenMid, r.baseline.cmiLrGivenMid] as const),
    ),
    shuffles: {
      nShuffles,
      obsGroupMeanILr,
      shufMeanILr: meanArr(shufLr),
      shufP95ILr: p95Arr(shufLr),
      pValueILrGe: (1 + geLr) / (nShuffles + 1),
      obsGroupMeanBInt8ch,
      shufMeanBInt8ch: meanArr(shufB8),
      obsMeanmatILr,
      shufMeanmatILrMean: meanArr(shufMmILr),
      shufMeanmatILrStd: stdArr(shufMmILr),
      obsMeanmatCore8BInt,
      shufMeanmatCore8BIntMean: meanArr(shufMmB8),
      shufMeanmatCore8BIntStd: stdArr(shufMmB8),
      obsMeanmatCore8EExt,
      shufMeanmatCore8EExtMean: meanArr(shufMmE8),
      obsMeanmatCore8Margin,
      shufMeanmatCore8MarginMean: meanArr(shufMmM8),
      shufMeanmatCore8MarginStd: stdArr(shufMmM8),
    },
  }
}

function auditDs4541GoodTsv(root: RawDs4541Json): Ds4541GoodTsvAudit {
  const rows: Ds4541GoodTsvSubject[] = []
  for (const sub of root.subjects) {
    const left = sub.good_tsv_left_indices
    const right = sub.good_tsv_right_indices
    const gBase = sub.baseline.good_tsv_primary
    const gLoc = sub.loc.good_tsv_primary
    const gRoc = sub.roc.good_tsv_primary
    const k = gBase.channel_count
    const mb = utToCorrMatrix(gBase.corr_ut, k)
    const ml = utToCorrMatrix(gLoc.corr_ut, k)
    const mr = utToCorrMatrix(gRoc.corr_ut, k)
    const cb = choleskyLower(mb, k)
    const cl = choleskyLower(ml, k)
    const cr = choleskyLower(mr, k)
    if (cb === null || cl === null || cr === null) {
      throw new Error(`good_tsv_primary not strictly PD for ${sub.subject_id}`)
    }
    rows.push({
      subjectId: sub.subject_id,
      channelCount: k,
      baselineMinChol: cb[1],
      locMinChol: cl[1],
      rocMinChol: cr[1],
      baselineILr: gaussianMI(mb, k, left, right),
      locILr: gaussianMI(ml, k, left, right),
      rocILr: gaussianMI(mr, k, left, right),
      baselineHEigNorm: gBase.h_eig_norm,
      locHEigNorm: gLoc.h_eig_norm,
      rocHEigNorm: gRoc.h_eig_norm,
      baselineLzcNorm: gBase.lzc_norm,
      locLzcNorm: gLoc.lzc_norm,
      rocLzcNorm: gRoc.lzc_norm,
    })
  }
  return {
    subjects: rows,
    pageILr: pageLK3(rows.map(r => [r.locILr, r.rocILr, r.baselineILr] as const)),
    pageHEigNorm: pageLK3(rows.map(r => [r.locHEigNorm, r.rocHEigNorm, r.baselineHEigNorm] as const)),
    pageLzcNorm: pageLK3(rows.map(r => [r.locLzcNorm, r.rocLzcNorm, r.baselineLzcNorm] as const)),
    wilcoxonHEigBaseMinusLoc: wilcoxonSignedRank(
      rows.map(r => r.baselineHEigNorm - r.locHEigNorm),
    ),
    wilcoxonLzcBaseMinusLoc: wilcoxonSignedRank(rows.map(r => r.baselineLzcNorm - r.locLzcNorm)),
  }
}

export interface SleepStateMetrics {
  readonly minCholeskyDiag6x6: number
  readonly minCmiSsa6x6: number
  readonly bInt6x6: number
  readonly iFpzPz6x6: number
  readonly wienerCmi6x6: number
  readonly wienerFRoot6x6: number
  readonly petzExpBound6x6: number
  readonly laminar6x6AutoCount: number
  readonly laminar6x6Crossings: number
  readonly laminar6x6NopenCrossings: number
  readonly surrFourierBint6x6: number
  readonly surrTimeRevBint6x6: number
  readonly minCholeskyDiag4x4: number
  readonly bInt4x4: number
  readonly eExt4x4: number
  readonly rawMargin4x4: number
  readonly uWhole4x4: number
  readonly wienerCmi4x4: number
  readonly wienerFRoot4x4: number
  readonly petzExpBound4x4: number
  readonly lzcMean: number
}

export interface SleepSubjectRow {
  readonly subjectId: string
  readonly wake: SleepStateMetrics
  readonly nremN3: SleepStateMetrics
  readonly rem: SleepStateMetrics
}

export interface SleepShuffleSummary {
  readonly nShuffles: number
  readonly obsWake6x6IFpzPz: number
  readonly shufWake6x6IFpzPzMean: number
  readonly shufWake6x6IFpzPzP95: number
  readonly pValue6x6IFpzPzGe: number
  readonly obsWake4x4UWhole: number
  readonly shufWake4x4UWholeMean: number
  readonly obsNrem4x4UWhole: number
  readonly shufNrem4x4UWholeMean: number
  readonly pValueNrem4x4UWholeGe: number
}

export interface SleepCohortAudit {
  readonly subjects: readonly SleepSubjectRow[]
  readonly mean6x6BIntWake: number
  readonly mean6x6BIntNrem: number
  readonly mean6x6BIntRem: number
  readonly mean6x6SurrFourierWake: number
  readonly mean6x6SurrTimeRevWake: number
  readonly mean6x6SurrFourierNrem: number
  readonly mean6x6SurrFourierRem: number
  readonly page6x6BInt: PageLResult
  readonly wilcoxon6x6BIntWakeMinusNrem: WilcoxonResult
  readonly wilcoxon6x6WakeVsFourier: WilcoxonResult
  readonly wilcoxon6x6WakeVsTimeRev: WilcoxonResult
  readonly wilcoxon6x6NremVsFourier: WilcoxonResult
  readonly wilcoxon6x6RemVsFourier: WilcoxonResult
  readonly page6x6IFpzPz: PageLResult
  readonly mean4x4BIntWake: number
  readonly mean4x4BIntNrem: number
  readonly mean4x4BIntRem: number
  readonly mean4x4EExtWake: number
  readonly mean4x4EExtNrem: number
  readonly mean4x4EExtRem: number
  readonly mean4x4MarginWake: number
  readonly mean4x4MarginNrem: number
  readonly mean4x4MarginRem: number
  readonly mean4x4UWholeWake: number
  readonly mean4x4UWholeNrem: number
  readonly mean4x4UWholeRem: number
  readonly page4x4BInt: PageLResult
  readonly page4x4Margin: PageLResult
  readonly page4x4UWhole: PageLResult
  readonly wilcoxon4x4UWholeWakeMinusNrem: WilcoxonResult
  readonly meanLzcWake: number
  readonly meanLzcNrem: number
  readonly meanLzcRem: number
  readonly pageLzcMean: PageLResult
  readonly shuffles: SleepShuffleSummary
}

function auditSleepState(
  st: RawSleepState,
  options: AuditMutationOptions = {},
): SleepStateMetrics {
  const m6 = utToCorrMatrix(st.corr_6x6_ut, 6)
  const m4 = utToCorrMatrix(st.corr_4x4_periph_ut, 4)
  const c6 = choleskyLower(m6, 6)
  const c4 = choleskyLower(m4, 4)
  if (c6 === null || c4 === null) throw new Error('sleep-edfx matrix must be strictly PD')
  const triples6: readonly (readonly [readonly number[], readonly number[], readonly number[]])[] = [
    [[0], [3], [1, 2]],
    [[0, 1], [4, 5], [2, 3]],
    [[2], [5], [0, 3]],
  ]
  let minCmiSsa6x6 = Number.POSITIVE_INFINITY
  for (const [x, z, y] of triples6) {
    const v = gaussianCMI(m6, 6, x, z, y)
    if (v < minCmiSsa6x6) minCmiSsa6x6 = v
  }
  const reg6 = [0, 1, 2, 3, 4, 5]
  const liveBInt6x6 = exactMinBipartitionMI(m6, 6, reg6)
  const bInt6x6 = options.replaceSleepRealWithFourierMutant
    ? st.surrogates.fourier_angle_bint_6x6
    : liveBInt6x6
  const iFpzPz6x6 = gaussianMI(m6, 6, [0, 1, 2], [3, 4, 5])
  const [wienerCmi6x6, wienerFRoot6x6, petzExpBound6x6] = gaussianWienerPetzFidelity(
    m6,
    6,
    [0, 3],
    [1, 4],
    [2, 5],
    { corruptFidelityMutant: options.corruptWienerFidelityMutant },
  )
  const [laminar6x6AutoCount, laminar6x6Crossings, , laminar6x6NopenCrossings] =
    laminarSubsetAudit(m6, 6, reg6, [], 0.005, {
      dropExternalPenaltyMutant: options.dropExternalPenaltyMutant,
    })

  const bInt4x4 = gaussianMI(m4, 4, [0], [1])
  const eExt4x4 = gaussianMI(m4, 4, [0, 1], [2, 3])
  const rawMargin4x4 = bInt4x4 - eExt4x4
  const uWhole4x4 = gradedUnity(bInt4x4, eExt4x4)
  const [wienerCmi4x4, wienerFRoot4x4, petzExpBound4x4] = gaussianWienerPetzFidelity(
    m4,
    4,
    [0],
    [1],
    [2, 3],
    { corruptFidelityMutant: options.corruptWienerFidelityMutant },
  )

  return {
    minCholeskyDiag6x6: c6[1],
    minCmiSsa6x6,
    bInt6x6,
    iFpzPz6x6,
    wienerCmi6x6,
    wienerFRoot6x6,
    petzExpBound6x6,
    laminar6x6AutoCount,
    laminar6x6Crossings,
    laminar6x6NopenCrossings,
    surrFourierBint6x6: st.surrogates.fourier_angle_bint_6x6,
    surrTimeRevBint6x6: st.surrogates.time_rev_shift_bint_6x6,
    minCholeskyDiag4x4: c4[1],
    bInt4x4,
    eExt4x4,
    rawMargin4x4,
    uWhole4x4,
    wienerCmi4x4,
    wienerFRoot4x4,
    petzExpBound4x4,
    lzcMean: st.lzc_mean,
  }
}

function auditSleepEdfx(
  root: RawSleepJson,
  nShuffles: number,
  options: AuditMutationOptions = {},
): SleepCohortAudit {
  const rows: SleepSubjectRow[] = []
  const wakeM6: Float64Array[] = []
  const wakeM4: Float64Array[] = []
  const nremM4: Float64Array[] = []
  for (const sub of root.subjects) {
    wakeM6.push(utToCorrMatrix(sub.wake.corr_6x6_ut, 6))
    wakeM4.push(utToCorrMatrix(sub.wake.corr_4x4_periph_ut, 4))
    nremM4.push(utToCorrMatrix(sub.nrem_n3.corr_4x4_periph_ut, 4))
    rows.push({
      subjectId: sub.subject_id,
      wake: auditSleepState(sub.wake, options),
      nremN3: auditSleepState(sub.nrem_n3, options),
      rem: auditSleepState(sub.rem, options),
    })
  }
  const n = rows.length
  const obsWake6x6IFpzPz = meanArr(rows.map(r => r.wake.iFpzPz6x6))
  const obsWake4x4UWhole = meanArr(rows.map(r => r.wake.uWhole4x4))
  const obsNrem4x4UWhole = meanArr(rows.map(r => r.nremN3.uWhole4x4))

  const shuf6mi: number[] = []
  const shufW4u: number[] = []
  const shufN4u: number[] = []
  for (let s = 0; s < nShuffles; s++) {
    const rng = DetRng.fromStream(0x51ee0001n, BigInt(s))
    let sum6mi = 0
    let sumW4u = 0
    let sumN4u = 0
    for (let idx = 0; idx < n; idx++) {
      const p6 = fisherYatesPerm(6, rng, options.disableShuffleMutant)
      const pm6 = permuteMatrix(wakeM6[idx]!, 6, p6)
      sum6mi += gaussianMI(pm6, 6, [0, 1, 2], [3, 4, 5])

      const p4w = fisherYatesPerm(4, rng, options.disableShuffleMutant)
      const pm4w = permuteMatrix(wakeM4[idx]!, 4, p4w)
      sumW4u += gradedUnity(gaussianMI(pm4w, 4, [0], [1]), gaussianMI(pm4w, 4, [0, 1], [2, 3]))

      const p4n = fisherYatesPerm(4, rng, options.disableShuffleMutant)
      const pm4n = permuteMatrix(nremM4[idx]!, 4, p4n)
      sumN4u += gradedUnity(gaussianMI(pm4n, 4, [0], [1]), gaussianMI(pm4n, 4, [0, 1], [2, 3]))
    }
    shuf6mi.push(sum6mi / n)
    shufW4u.push(sumW4u / n)
    shufN4u.push(sumN4u / n)
  }
  const ge6mi = shuf6mi.filter(v => v >= obsWake6x6IFpzPz - 1e-12).length
  const geN4u = shufN4u.filter(v => v >= obsNrem4x4UWhole - 1e-12).length

  return {
    subjects: rows,
    mean6x6BIntWake: meanArr(rows.map(r => r.wake.bInt6x6)),
    mean6x6BIntNrem: meanArr(rows.map(r => r.nremN3.bInt6x6)),
    mean6x6BIntRem: meanArr(rows.map(r => r.rem.bInt6x6)),
    mean6x6SurrFourierWake: meanArr(rows.map(r => r.wake.surrFourierBint6x6)),
    mean6x6SurrTimeRevWake: meanArr(rows.map(r => r.wake.surrTimeRevBint6x6)),
    mean6x6SurrFourierNrem: meanArr(rows.map(r => r.nremN3.surrFourierBint6x6)),
    mean6x6SurrFourierRem: meanArr(rows.map(r => r.rem.surrFourierBint6x6)),
    page6x6BInt: pageLK3(rows.map(r => [r.nremN3.bInt6x6, r.rem.bInt6x6, r.wake.bInt6x6] as const)),
    wilcoxon6x6BIntWakeMinusNrem: wilcoxonSignedRank(
      rows.map(r => r.wake.bInt6x6 - r.nremN3.bInt6x6),
    ),
    wilcoxon6x6WakeVsFourier: wilcoxonSignedRank(
      rows.map(r => r.wake.bInt6x6 - r.wake.surrFourierBint6x6),
    ),
    wilcoxon6x6WakeVsTimeRev: wilcoxonSignedRank(
      rows.map(r => r.wake.bInt6x6 - r.wake.surrTimeRevBint6x6),
    ),
    wilcoxon6x6NremVsFourier: wilcoxonSignedRank(
      rows.map(r => r.nremN3.bInt6x6 - r.nremN3.surrFourierBint6x6),
    ),
    wilcoxon6x6RemVsFourier: wilcoxonSignedRank(
      rows.map(r => r.rem.bInt6x6 - r.rem.surrFourierBint6x6),
    ),
    page6x6IFpzPz: pageLK3(
      rows.map(r => [r.nremN3.iFpzPz6x6, r.rem.iFpzPz6x6, r.wake.iFpzPz6x6] as const),
    ),
    mean4x4BIntWake: meanArr(rows.map(r => r.wake.bInt4x4)),
    mean4x4BIntNrem: meanArr(rows.map(r => r.nremN3.bInt4x4)),
    mean4x4BIntRem: meanArr(rows.map(r => r.rem.bInt4x4)),
    mean4x4EExtWake: meanArr(rows.map(r => r.wake.eExt4x4)),
    mean4x4EExtNrem: meanArr(rows.map(r => r.nremN3.eExt4x4)),
    mean4x4EExtRem: meanArr(rows.map(r => r.rem.eExt4x4)),
    mean4x4MarginWake: meanArr(rows.map(r => r.wake.rawMargin4x4)),
    mean4x4MarginNrem: meanArr(rows.map(r => r.nremN3.rawMargin4x4)),
    mean4x4MarginRem: meanArr(rows.map(r => r.rem.rawMargin4x4)),
    mean4x4UWholeWake: obsWake4x4UWhole,
    mean4x4UWholeNrem: obsNrem4x4UWhole,
    mean4x4UWholeRem: meanArr(rows.map(r => r.rem.uWhole4x4)),
    page4x4BInt: pageLK3(rows.map(r => [r.nremN3.bInt4x4, r.rem.bInt4x4, r.wake.bInt4x4] as const)),
    page4x4Margin: pageLK3(
      rows.map(r => [r.nremN3.rawMargin4x4, r.rem.rawMargin4x4, r.wake.rawMargin4x4] as const),
    ),
    page4x4UWhole: pageLK3(
      rows.map(r => [r.nremN3.uWhole4x4, r.rem.uWhole4x4, r.wake.uWhole4x4] as const),
    ),
    wilcoxon4x4UWholeWakeMinusNrem: wilcoxonSignedRank(
      rows.map(r => r.wake.uWhole4x4 - r.nremN3.uWhole4x4),
    ),
    meanLzcWake: meanArr(rows.map(r => r.wake.lzcMean)),
    meanLzcNrem: meanArr(rows.map(r => r.nremN3.lzcMean)),
    meanLzcRem: meanArr(rows.map(r => r.rem.lzcMean)),
    pageLzcMean: pageLK3(
      rows.map(r =>
        options.reverseSleepLzcOrderMutant
          ? ([r.wake.lzcMean, r.rem.lzcMean, r.nremN3.lzcMean] as const)
          : ([r.nremN3.lzcMean, r.rem.lzcMean, r.wake.lzcMean] as const),
      ),
    ),
    shuffles: {
      nShuffles,
      obsWake6x6IFpzPz,
      shufWake6x6IFpzPzMean: meanArr(shuf6mi),
      shufWake6x6IFpzPzP95: p95Arr(shuf6mi),
      pValue6x6IFpzPzGe: (1 + ge6mi) / (nShuffles + 1),
      obsWake4x4UWhole,
      shufWake4x4UWholeMean: meanArr(shufW4u),
      obsNrem4x4UWhole,
      shufNrem4x4UWholeMean: meanArr(shufN4u),
      pValueNrem4x4UWholeGe: (1 + geN4u) / (nShuffles + 1),
    },
  }
}

export interface VolumeConductionRow {
  readonly alpha: number
  readonly rho: number
  readonly oneMinusRhoSq: number
  readonly analyticRatioSq: number
  readonly miNats: number
}

export function evalVolumeConductionModel(
  options: { readonly invertSignMutant?: boolean } = {},
): readonly VolumeConductionRow[] {
  return [0.0, 0.1, 0.25, 0.5, 0.75].map(alpha => {
    const rho = (2 * alpha) / (1 + alpha * alpha)
    const oneMinusRhoSq = options.invertSignMutant ? 1 + rho * rho : 1 - rho * rho
    const ratio = (1 - alpha * alpha) / (1 + alpha * alpha)
    const analyticRatioSq = ratio * ratio
    const cov = new Float64Array([
      1 + alpha * alpha,
      2 * alpha,
      2 * alpha,
      1 + alpha * alpha,
    ])
    const miNats = options.invertSignMutant
      ? -0.5 * Math.log(oneMinusRhoSq)
      : gaussianMI(cov, 2, [0], [1])
    return {
      alpha,
      rho,
      oneMinusRhoSq,
      analyticRatioSq,
      miNats,
    }
  })
}

export interface RealHumanEegAuditSummary {
  readonly mode: 'smoke' | 'full'
  readonly nShuffles: number
  readonly shaDs005620: string
  readonly shaDs004541: string
  readonly shaSleepEdfx: string
  readonly allPinsVerified: boolean
  readonly ds005620Raw: Ds5620MontageAudit
  readonly ds005620Car: Ds5620MontageAudit
  readonly ds004541Raw: Ds4541MontageAudit
  readonly ds004541Car: Ds4541MontageAudit
  readonly ds004541GoodTsv: Ds4541GoodTsvAudit
  readonly sleepEdfx: SleepCohortAudit
  readonly volumeConduction: readonly VolumeConductionRow[]
  readonly choleskyPdMatricesChecked: number
  readonly wienerPetzMatricesChecked: number
  readonly ssaCmiMatricesChecked: number
  readonly laminarMatricesChecked: number
  readonly corrVsCovMatricesChecked: number
  readonly globalMinCholeskyDiag: number
  readonly globalMinCmiSsa: number
  readonly globalMinWienerPetzGap: number
  readonly globalMaxWienerFRoot: number
  readonly totalLaminarCrossings: number
  readonly totalNopenCrossings: number
  readonly maxCorrVsCovScaleErr: number
}

export function runRealHumanEegAuditTS(
  smoke: boolean,
  options: AuditMutationOptions = {},
): RealHumanEegAuditSummary {
  const nShuffles = smoke ? 20 : 100
  const b1 = readFileSync(resolve(EEG_DATA_DIR, 'ds005620-propofol-full-cov.json'))
  const b2 = readFileSync(resolve(EEG_DATA_DIR, 'ds004541-clinical-anesthesia.json'))
  const b3 = readFileSync(resolve(EEG_DATA_DIR, 'sleep-edfx-within-subject.json'))

  const b1Checked = options.corruptDs5620HashMutant ? Buffer.concat([b1, Buffer.from(' ')]) : b1
  const shaDs005620 = sha256Buffer(b1Checked)
  const shaDs004541 = sha256Buffer(b2)
  const shaSleepEdfx = sha256Buffer(b3)

  const allPinsVerified =
    shaDs005620 === PIN_DS005620_SHA256 &&
    shaDs004541 === PIN_DS004541_SHA256 &&
    shaSleepEdfx === PIN_SLEEP_EDFX_SHA256

  if (!allPinsVerified) {
    throw new Error(
      `SHA-256 pin mismatch: ds005620=${shaDs005620}, ds004541=${shaDs004541}, sleep=${shaSleepEdfx}`,
    )
  }

  const j1 = JSON.parse(b1.toString('utf8')) as RawDs5620Json
  const j2 = JSON.parse(b2.toString('utf8')) as RawDs4541Json
  const j3 = JSON.parse(b3.toString('utf8')) as RawSleepJson

  const ds005620Raw = auditDs5620Montage(j1, 'raw', nShuffles, 0x56200001n, options)
  const ds005620Car = auditDs5620Montage(j1, 'car', nShuffles, 0x56200002n, options)
  const ds004541Raw = auditDs4541Montage(j2, 'raw', nShuffles, 0x45410001n, options)
  const ds004541Car = auditDs4541Montage(j2, 'car', nShuffles, 0x45410002n, options)
  const ds004541GoodTsv = auditDs4541GoodTsv(j2)
  const sleepEdfx = auditSleepEdfx(j3, nShuffles, options)
  const volumeConduction = evalVolumeConductionModel({
    invertSignMutant: options.invertVolumeConductionSignMutant,
  })

  let choleskyPdMatricesChecked = 0
  let wienerPetzMatricesChecked = 0
  let ssaCmiMatricesChecked = 0
  let laminarMatricesChecked = 0
  let corrVsCovMatricesChecked = 0
  let globalMinCholeskyDiag = Number.POSITIVE_INFINITY
  let globalMinCmiSsa = Number.POSITIVE_INFINITY
  let globalMinWienerPetzGap = Number.POSITIVE_INFINITY
  let globalMaxWienerFRoot = Number.NEGATIVE_INFINITY
  let totalLaminarCrossings = 0
  let totalNopenCrossings = 0
  let maxCorrVsCovScaleErr = 0

  for (const m of [ds005620Raw, ds005620Car]) {
    for (const s of m.subjects) {
      for (const st of [s.awake, s.propofol]) {
        choleskyPdMatricesChecked++
        ssaCmiMatricesChecked++
        wienerPetzMatricesChecked++
        laminarMatricesChecked++
        corrVsCovMatricesChecked++
        globalMinCholeskyDiag = Math.min(globalMinCholeskyDiag, st.minCholeskyDiag)
        globalMinCmiSsa = Math.min(globalMinCmiSsa, st.minCmiSsa)
        globalMinWienerPetzGap = Math.min(globalMinWienerPetzGap, st.wienerFRoot - st.petzExpBound)
        globalMaxWienerFRoot = Math.max(globalMaxWienerFRoot, st.wienerFRoot)
        totalLaminarCrossings += st.laminarCoreCrossings
        totalNopenCrossings += st.laminarCoreNopenCrossings
        maxCorrVsCovScaleErr = Math.max(maxCorrVsCovScaleErr, st.corrVsCovMaxDiff)
      }
    }
  }
  for (const m of [ds004541Raw, ds004541Car]) {
    for (const s of m.subjects) {
      for (const st of [s.baseline, s.loc, s.roc]) {
        choleskyPdMatricesChecked++
        ssaCmiMatricesChecked++
        wienerPetzMatricesChecked++
        laminarMatricesChecked++
        globalMinCholeskyDiag = Math.min(globalMinCholeskyDiag, st.minCholeskyDiag)
        globalMinCmiSsa = Math.min(globalMinCmiSsa, st.minCmiSsa)
        globalMinWienerPetzGap = Math.min(globalMinWienerPetzGap, st.wienerFRoot - st.petzExpBound)
        globalMaxWienerFRoot = Math.max(globalMaxWienerFRoot, st.wienerFRoot)
        totalLaminarCrossings += st.laminarCoreCrossings
        totalNopenCrossings += st.laminarCoreNopenCrossings
      }
    }
  }
  for (const s of ds004541GoodTsv.subjects) {
    choleskyPdMatricesChecked += 3
    globalMinCholeskyDiag = Math.min(
      globalMinCholeskyDiag,
      s.baselineMinChol,
      s.locMinChol,
      s.rocMinChol,
    )
  }
  for (const s of sleepEdfx.subjects) {
    for (const st of [s.wake, s.nremN3, s.rem]) {
      choleskyPdMatricesChecked += 2
      ssaCmiMatricesChecked++
      wienerPetzMatricesChecked += 2
      laminarMatricesChecked++
      globalMinCholeskyDiag = Math.min(
        globalMinCholeskyDiag,
        st.minCholeskyDiag6x6,
        st.minCholeskyDiag4x4,
      )
      globalMinCmiSsa = Math.min(globalMinCmiSsa, st.minCmiSsa6x6)
      globalMinWienerPetzGap = Math.min(
        globalMinWienerPetzGap,
        st.wienerFRoot6x6 - st.petzExpBound6x6,
        st.wienerFRoot4x4 - st.petzExpBound4x4,
      )
      globalMaxWienerFRoot = Math.max(globalMaxWienerFRoot, st.wienerFRoot6x6, st.wienerFRoot4x4)
      totalLaminarCrossings += st.laminar6x6Crossings
      totalNopenCrossings += st.laminar6x6NopenCrossings
    }
  }

  return {
    mode: smoke ? 'smoke' : 'full',
    nShuffles,
    shaDs005620,
    shaDs004541,
    shaSleepEdfx,
    allPinsVerified,
    ds005620Raw,
    ds005620Car,
    ds004541Raw,
    ds004541Car,
    ds004541GoodTsv,
    sleepEdfx,
    volumeConduction,
    choleskyPdMatricesChecked,
    wienerPetzMatricesChecked,
    ssaCmiMatricesChecked,
    laminarMatricesChecked,
    corrVsCovMatricesChecked,
    globalMinCholeskyDiag,
    globalMinCmiSsa,
    globalMinWienerPetzGap,
    globalMaxWienerFRoot,
    totalLaminarCrossings,
    totalNopenCrossings,
    maxCorrVsCovScaleErr,
  }
}
