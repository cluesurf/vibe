// Intracranial ECoG, Source-Localized EEG, and Callosotomy Audit
//
// Strictly deterministic (64-bit SplitMix64 RNG only for deterministic Fisher-Yates channel
// shuffles, zero Math.random), zero external runtime dependencies beyond Node built-ins,
// strict TypeScript, bit-for-bit algorithm parity (< 1e-9) with
// code/compute/physics/intracranial-ecog-eeg-rust/src/main.rs.
//
// Audits five SHA-256-pinned real human public archives:
//   1. OpenNeuro ds004370 (PRIOS, N = 7 paired awake SPESclin vs propofol SPESprop intracranial ECoG)
//   2. OpenNeuro ds005620 propofol full-cov (N = 19 awake vs propofol, raw vs CAR vs 3-shell eLORETA)
//   3. OpenNeuro ds005620 TMS-EEG PCI (N = 12 paired awake vs propofol, exact Comolatti 2019 PCI_st)
//   4. OpenNeuro ds002721 affective music EEG (N = 31, 1,240 trials, eLORETA + valence/arousal OLS)
//   5. OpenNeuro ds003751 DENS affective EEG (N = 18, 147 clean trials, eLORETA + valence/arousal/EMG OLS)
// plus the exact two-hemisphere 3-shell split-brain callosotomy forward/inverse diagnostic and
// clinical cohort power bounds.

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const PIN_DS004370_SHA256 =
  'f15a6d5a9fee4d2565e328a6ac4a227bf8af1b766c76e518b3191ffad23bb89e'
export const PIN_DS005620_COV_SHA256 =
  '5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111'
export const PIN_DS005620_PCI_SHA256 =
  '3b09cb19040c05de95458ac64f341fcb02b83ffe351d0dbddeaec62b9188d054'
export const PIN_DS002721_SHA256 =
  '9b7c4352ef0474d7bba74a42ae3e7f981df5e8a64d1e545c2d1374f65eb0387b'
export const PIN_DS003751_SHA256 =
  '126e7a48f225640894d9c3a45bcc1e5b9bee28cf879ac07b74ddb35d99b8b735'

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

function splitmix64Mix(zIn: bigint): bigint {
  let z = zIn & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

export class DetRng {
  private state: bigint

  private constructor(state: bigint) {
    this.state = state & MASK64
  }

  static fromStream(baseSeed: bigint, streamId: bigint): DetRng {
    const inner = splitmix64Mix(
      (((streamId + 1n) * GOLDEN64) & MASK64) + STREAM_OFFSET64,
    )
    return new DetRng(splitmix64Mix(baseSeed ^ inner))
  }

  nextU64(): bigint {
    this.state = (this.state + GOLDEN64) & MASK64
    return splitmix64Mix(this.state)
  }
}

export function sha256Buffer(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex')
}

// ============================================================================
// 2. LINEAR ALGEBRA & GAUSSIAN INFORMATION ESTIMATORS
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
  offDiagScale = 1,
): Float64Array {
  if (vars.length !== n) {
    throw new Error(`Variance length mismatch: got ${vars.length}, expected ${n}`)
  }
  const corr = utToCorrMatrix(ut, n)
  const cov = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    const si = Math.sqrt(vars[i]!)
    for (let j = 0; j < n; j++) {
      const f = i === j ? 1 : offDiagScale
      cov[i * n + j] = corr[i * n + j]! * f * si * Math.sqrt(vars[j]!)
    }
  }
  return cov
}

export function covToCorrMatrix(cov: Float64Array, n: number): Float64Array {
  const corr = new Float64Array(n * n)
  const stds = new Float64Array(n)
  for (let i = 0; i < n; i++) stds[i] = Math.sqrt(cov[i * n + i]!)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      corr[i * n + j] = i === j ? 1 : cov[i * n + j]! / (stds[i]! * stds[j]!)
    }
  }
  return corr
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

function matmul(
  a: Float64Array,
  b: Float64Array,
  rows: number,
  inner: number,
  cols: number,
): Float64Array {
  const out = new Float64Array(rows * cols)
  for (let i = 0; i < rows; i++) {
    for (let k = 0; k < inner; k++) {
      const aik = a[i * inner + k]!
      for (let j = 0; j < cols; j++) {
        out[i * cols + j] = out[i * cols + j]! + aik * b[k * cols + j]!
      }
    }
  }
  return out
}

function transpose(a: Float64Array, rows: number, cols: number): Float64Array {
  const out = new Float64Array(rows * cols)
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) out[j * rows + i] = a[i * cols + j]!
  }
  return out
}

export function gaussianMI(
  cov: Float64Array,
  p: number,
  a: readonly number[],
  b: readonly number[],
): number {
  if (a.length === 0 || b.length === 0) return 0
  const ab = [...a, ...b]
  return 0.5 * (logDetPd(cov, p, a) + logDetPd(cov, p, b) - logDetPd(cov, p, ab))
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
  if (bInt <= 1e-12) return 0
  const raw = (bInt - eExt) / bInt
  if (raw <= 0) return 0
  if (raw >= 1) return 1
  return raw
}

function gaussianWienerPetzFidelity(
  cov: Float64Array,
  p: number,
  internal: readonly number[],
  blanket: readonly number[],
  env: readonly number[],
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
    const tmp = matmul(sic, sccInv, ni, nc, nc)
    const sicT = transpose(sic, ni, nc)
    const corr = matmul(tmp, sicT, ni, nc, ni)
    const out = new Float64Array(sii)
    for (let k = 0; k < ni * ni; k++) out[k] = out[k]! - corr[k]!
    return out
  }
  const be = [...blanket, ...env]
  const sIb = schur(internal, blanket)
  const sIbe = schur(internal, be)
  const ni = internal.length
  const idxI = Array.from({ length: ni }, (_, i) => i)
  const ldIb = logDetPd(sIb, ni, idxI)
  const ldIbe = logDetPd(sIbe, ni, idxI)
  const cmi = 0.5 * (ldIb - ldIbe)
  const avg = new Float64Array(ni * ni)
  for (let k = 0; k < ni * ni; k++) avg[k] = 0.5 * (sIb[k]! + sIbe[k]!)
  const ldAvg = logDetPd(avg, ni, idxI)
  const fRoot = Math.exp(0.25 * ldIb + 0.25 * ldIbe - 0.5 * ldAvg)
  const petzBound = Math.exp(-0.5 * cmi)
  return [cmi, fRoot, petzBound]
}

function countCrossingOverlaps(masks: readonly number[]): number {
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

function laminarSubsetAudit(
  cov: Float64Array,
  p: number,
  core: readonly number[],
  outerEnv: readonly number[],
  nopenThreshold: number,
  dropExternalPenalty = false,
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
    for (const e of outerEnv) comp.push(e)
    const bi = exactMinBipartitionMI(cov, p, reg)
    const ee = dropExternalPenalty || comp.length === 0 ? 0 : gaussianMI(cov, p, reg, comp)
    if (bi > ee + 1e-12) autoMasks.push(mask)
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
// 3. EXACT WILCOXON SIGNED-RANK & DESCRIPTIVE STATS
// ============================================================================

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
    .map(d => [Math.abs(d), d > 0 ? 1 : -1] as const)
    .sort((a, b) => a[0] - b[0])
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
    while (j + 1 < n && Math.abs(nz[j + 1]![0] - nz[i]![0]) <= 1e-15) j++
    const avgRank = 0.5 * (i + 1 + j + 1)
    for (let k = i; k <= j; k++) {
      if (nz[k]![1] > 0) wPlus += avgRank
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
    const next = new Float64Array(dp)
    for (let s = 0; s <= maxW - r; s++) next[s + r] = next[s + r]! + dp[s]!
    dp = next
  }
  const total = 2 ** n
  const geStart = Math.max(0, Math.ceil(wPlus - 1e-12))
  let tailGe = 0
  for (let s = Math.min(geStart, maxW + 1); s <= maxW; s++) tailGe += dp[s]!
  const leEnd = Math.max(0, Math.floor(wPlus + 1e-12))
  let tailLe = 0
  for (let s = 0; s <= Math.min(leEnd, maxW); s++) tailLe += dp[s]!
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

function meanArr(xs: readonly number[]): number {
  if (xs.length === 0) return 0
  let s = 0
  for (const x of xs) s += x
  return s / xs.length
}

function sampleStd(xs: readonly number[]): number {
  if (xs.length < 2) return 0
  const m = meanArr(xs)
  let ss = 0
  for (const x of xs) ss += (x - m) * (x - m)
  return Math.sqrt(ss / (xs.length - 1))
}

function pearsonR(xs: readonly number[], ys: readonly number[]): number {
  const mx = meanArr(xs)
  const my = meanArr(ys)
  let sxy = 0
  let sxx = 0
  let syy = 0
  for (let i = 0; i < xs.length; i++) {
    const dx = xs[i]! - mx
    const dy = ys[i]! - my
    sxy += dx * dy
    sxx += dx * dx
    syy += dy * dy
  }
  if (sxx <= 1e-15 || syy <= 1e-15) return 0
  return sxy / Math.sqrt(sxx * syy)
}

function diffVec(a: readonly number[], b: readonly number[]): number[] {
  return a.map((x, i) => x - b[i]!)
}

function fisherYatesPerm(n: number, rng: DetRng, disable = false): number[] {
  const perm = Array.from({ length: n }, (_, i) => i)
  if (disable) return perm
  for (let i = n - 1; i >= 1; i--) {
    const j = Number(rng.nextU64() % BigInt(i + 1))
    const tmp = perm[i]!
    perm[i] = perm[j]!
    perm[j] = tmp
  }
  return perm
}

// ============================================================================
// 4. EXACT 3-SHELL SPHERICAL-HEAD LEAD-FIELD & ITERATIVE eLORETA INVERSE
// ============================================================================

function canonical12ElectrodesUnitSphere(): readonly (readonly [number, number, number])[] {
  const degPairs: readonly (readonly [number, number])[] = [
    [54.5, 130.0],
    [85.0, 144.0],
    [45.0, 180.0],
    [85.0, 180.0],
    [54.5, 230.0],
    [85.0, 252.0],
    [54.5, 50.0],
    [85.0, 36.0],
    [45.0, 0.0],
    [85.0, 0.0],
    [54.5, 310.0],
    [85.0, 288.0],
  ]
  return degPairs.map(([thDeg, phDeg]) => {
    const th = (thDeg * Math.PI) / 180
    const ph = (phDeg * Math.PI) / 180
    return [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)] as const
  })
}

function legendreP(n: number, x: number): number {
  if (n === 0) return 1
  if (n === 1) return x
  let p0 = 1
  let p1 = x
  for (let k = 2; k <= n; k++) {
    const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
    p0 = p1
    p1 = pk
  }
  return p1
}

function threeShellRadialModeCoeff(
  n: number,
  rC: number,
  r1: number,
  r2: number,
  xi: number,
): number {
  const srcVal = (n * rC ** (n - 1)) / r1 ** (n + 1)
  const srcDer = -(n * (n + 1) * rC ** (n - 1)) / r1 ** (n + 2)
  const r1n = r1 ** n
  const r1m = r1 ** -(n + 1)
  const r2n = r2 ** n
  const r2m = r2 ** -(n + 1)
  const k3 = n / (n + 1)

  const a: number[][] = [
    [r1n, -r1n, -r1m, 0, -srcVal],
    [n * r1 ** (n - 1), -xi * n * r1 ** (n - 1), xi * (n + 1) * r1 ** -(n + 2), 0, -srcDer],
    [0, r2n, r2m, -(r2n + k3 * r2m), 0],
    [
      0,
      xi * n * r2 ** (n - 1),
      -xi * (n + 1) * r2 ** -(n + 2),
      -(n * r2 ** (n - 1) - k3 * (n + 1) * r2 ** -(n + 2)),
      0,
    ],
  ]

  for (let col = 0; col < 4; col++) {
    let piv = col
    for (let r = col + 1; r < 4; r++) {
      if (Math.abs(a[r]![col]!) > Math.abs(a[piv]![col]!)) piv = r
    }
    const tmp = a[col]!
    a[col] = a[piv]!
    a[piv] = tmp
    const pv = a[col]![col]!
    for (let r = col + 1; r < 4; r++) {
      const f = a[r]![col]! / pv
      for (let c = col; c < 5; c++) a[r]![c] = a[r]![c]! - f * a[col]![c]!
    }
  }
  const x = [0, 0, 0, 0]
  for (let r = 3; r >= 0; r--) {
    let s = a[r]![4]!
    for (let c = r + 1; c < 4; c++) s -= a[r]![c]! * x[c]!
    x[r] = s / a[r]![r]!
  }
  return (x[3]! * (2 * n + 1)) / (n + 1)
}

export function buildThreeShellLeadField12x12(): Float64Array {
  const pts = canonical12ElectrodesUnitSphere()
  const coeffs = new Float64Array(13)
  let diagVal = 0
  for (let n = 1; n <= 12; n++) {
    coeffs[n] = threeShellRadialModeCoeff(n, 0.82, 0.87, 0.92, 0.05)
    diagVal += coeffs[n]!
  }
  const lf = new Float64Array(144)
  for (let i = 0; i < 12; i++) {
    const pi = pts[i]!
    for (let j = 0; j < 12; j++) {
      const pj = pts[j]!
      const dot = Math.max(-1, Math.min(1, pi[0] * pj[0] + pi[1] * pj[1] + pi[2] * pj[2]))
      let val = 0
      for (let n = 1; n <= 12; n++) val += coeffs[n]! * legendreP(n, dot)
      lf[i * 12 + j] = val / diagVal
    }
  }
  return lf
}

export function buildEloretaOperator(
  lf: Float64Array,
  m: number,
  lambda: number,
  iters = 40,
): readonly [Float64Array, number] {
  const lfT = transpose(lf, m, m)
  const w = new Float64Array(m).fill(1)
  let maxRelDiff = 0
  for (let it = 0; it < iters; it++) {
    const lDinv = new Float64Array(m * m)
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) lDinv[i * m + j] = lf[i * m + j]! / w[j]!
    }
    const gram = matmul(lDinv, lfT, m, m, m)
    for (let i = 0; i < m; i++) gram[i * m + i] = gram[i * m + i]! + lambda
    const gramInv = invertSpd(gram, m)
    const prod = matmul(matmul(lfT, gramInv, m, m, m), lf, m, m, m)
    maxRelDiff = 0
    for (let j = 0; j < m; j++) {
      const wNew = Math.sqrt(Math.max(1e-18, prod[j * m + j]!))
      const rel = Math.abs(wNew - w[j]!) / Math.max(1e-18, w[j]!)
      if (rel > maxRelDiff) maxRelDiff = rel
      w[j] = wNew
    }
  }
  const lDinv = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) lDinv[i * m + j] = lf[i * m + j]! / w[j]!
  }
  const gram = matmul(lDinv, lfT, m, m, m)
  for (let i = 0; i < m; i++) gram[i * m + i] = gram[i * m + i]! + lambda
  const gramInv = invertSpd(gram, m)
  const dinvLt = new Float64Array(m * m)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) dinvLt[i * m + j] = lfT[i * m + j]! / w[i]!
  }
  return [matmul(dinvLt, gramInv, m, m, m), maxRelDiff]
}

function buildTikhonovMnOperator(lf: Float64Array, m: number, lambda: number): Float64Array {
  const lfT = transpose(lf, m, m)
  const gram = matmul(lf, lfT, m, m, m)
  for (let i = 0; i < m; i++) gram[i * m + i] = gram[i * m + i]! + lambda
  return matmul(lfT, invertSpd(gram, m), m, m, m)
}

function applySourceInverseToCov(w: Float64Array, cov: Float64Array, p: number): Float64Array {
  const bw = new Float64Array(p * p)
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) bw[i * p + j] = w[i * 12 + j]!
  }
  for (let i = 12; i < p; i++) bw[i * p + i] = 1
  const out = matmul(matmul(bw, cov, p, p, p), transpose(bw, p, p), p, p, p)
  for (let i = 0; i < p; i++) {
    for (let j = i + 1; j < p; j++) {
      const sym = 0.5 * (out[i * p + j]! + out[j * p + i]!)
      out[i * p + j] = sym
      out[j * p + i] = sym
    }
  }
  return out
}

// ============================================================================
// 5. PCI_st (COMOLATTI ET AL. 2019) & BIVARIATE AFFECTIVE OLS
// ============================================================================

interface PciCompJson {
  readonly base_uv: readonly number[]
  readonly resp_uv: readonly number[]
}

interface PciStateJson {
  readonly n_trials_kept: number
  readonly gmfp_base_uv: number
  readonly components: readonly PciCompJson[]
}

function computePciStState(
  stateObj: PciStateJson,
  respStartIdx: number,
): readonly [number, number] {
  const kSt = 1.2
  const minSnr = 1.1
  const nSteps = 100
  let totalPci = 0
  let nActive = 0

  for (const comp of stateObj.components) {
    const baseV = comp.base_uv
    const respV = comp.resp_uv.slice(respStartIdx)
    const nb = baseV.length
    const nr = respV.length
    let bs = 0
    for (const x of baseV) bs += x * x
    let rs = 0
    for (const x of respV) rs += x * x
    const baseRms = Math.sqrt(bs / nb)
    const respRms = Math.sqrt(rs / nr)
    const snr = baseRms > 1e-12 ? respRms / baseRms : 0
    if (snr < minSnr) continue
    nActive++

    const dBase = new Float64Array(nb * nb)
    const dResp = new Float64Array(nr * nr)
    let dMin = Number.POSITIVE_INFINITY
    let dMax = 0
    for (let i = 0; i < nb; i++) {
      for (let j = 0; j < nb; j++) {
        const d = Math.abs(baseV[i]! - baseV[j]!)
        dBase[i * nb + j] = d
        if (d < dMin) dMin = d
        if (d > dMax) dMax = d
      }
    }
    for (let i = 0; i < nr; i++) {
      for (let j = 0; j < nr; j++) {
        const d = Math.abs(respV[i]! - respV[j]!)
        dResp[i * nr + j] = d
        if (d < dMin) dMin = d
        if (d > dMax) dMax = d
      }
    }
    if (dMax <= dMin + 1e-15) continue
    let bestDnst = 0
    for (let step = 0; step < nSteps; step++) {
      const eps = dMin + (dMax - dMin) * (step / (nSteps - 1))
      let trBase = 0
      for (let i = 0; i < nb; i++) {
        let prev = dBase[i * nb]! <= eps
        for (let j = 1; j < nb; j++) {
          const cur = dBase[i * nb + j]! <= eps
          if (cur !== prev) {
            trBase++
            prev = cur
          }
        }
      }
      let trResp = 0
      for (let i = 0; i < nr; i++) {
        let prev = dResp[i * nr]! <= eps
        for (let j = 1; j < nr; j++) {
          const cur = dResp[i * nr + j]! <= eps
          if (cur !== prev) {
            trResp++
            prev = cur
          }
        }
      }
      const nstBase = trBase / (nb * nb)
      const nstResp = trResp / (nr * nr)
      const dnst = nr * (nstResp - kSt * nstBase)
      if (dnst > bestDnst) bestDnst = dnst
    }
    totalPci += bestDnst
  }
  return [totalPci, nActive]
}

/** Pooled Mann-Whitney ROC AUC comparing positive (`pos`) and negative (`neg`) observations. */
export function rocAucMannWhitney(pos: readonly number[], neg: readonly number[]): number {
  let wins = 0
  for (const p of pos) {
    for (const n of neg) {
      if (p > n + 1e-12) wins += 1
      else if (Math.abs(p - n) <= 1e-12) wins += 0.5
    }
  }
  return wins / (pos.length * neg.length)
}

// ============================================================================
// 5B. EXACT FINITE-SAMPLE TWO-SAMPLE NONCENTRAL-t POWER INTEGRATION
// ============================================================================

function lgammaExact(z: number): number {
  const g = 7
  const p = [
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
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgammaExact(1 - z)
  }
  const zm1 = z - 1
  let x = p[0]!
  for (let i = 1; i < p.length; i++) x += p[i]! / (zm1 + i)
  const t = zm1 + g + 0.5
  return 0.5 * Math.log(2 * Math.PI) + (zm1 + 0.5) * Math.log(t) - t + Math.log(x)
}

function erfcExact(x: number): number {
  if (x < 0) return 2 - erfcExact(-x)
  if (x === 0) return 1
  if (x <= 3.5) {
    let term = x
    let sum = x
    const x2 = 2 * x * x
    for (let k = 1; k < 100; k++) {
      term *= x2 / (2 * k + 1)
      sum += term
      if (Math.abs(term) <= 1e-16 * Math.abs(sum)) break
    }
    const erfVal = (2 / Math.sqrt(Math.PI)) * Math.exp(-x * x) * sum
    return Math.max(0, 1 - erfVal)
  }
  const tiny = 1e-300
  const b = x
  let c = 1 / tiny
  let d = 1 / b
  let h = d
  for (let k = 1; k <= 100; k++) {
    const a = 0.5 * k
    d = b + a * d
    if (Math.abs(d) < tiny) d = tiny
    c = b + a / c
    if (Math.abs(c) < tiny) c = tiny
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-15) break
  }
  return (Math.exp(-x * x) / Math.sqrt(Math.PI)) * h
}

function normalCdf(x: number): number {
  return 0.5 * erfcExact(-x / Math.SQRT2)
}

function betacf(a: number, b: number, x: number): number {
  const tiny = 1e-300
  const qab = a + b
  const qap = a + 1
  const qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < tiny) d = tiny
  d = 1 / d
  let h = d
  for (let m = 1; m <= 200; m++) {
    const m2 = 2 * m
    const aa1 = (m * (b - m) * x) / ((qam + m2) * (a + m2))
    d = 1 + aa1 * d
    if (Math.abs(d) < tiny) d = tiny
    c = 1 + aa1 / c
    if (Math.abs(c) < tiny) c = tiny
    d = 1 / d
    h *= d * c
    const aa2 = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))
    d = 1 + aa2 * d
    if (Math.abs(d) < tiny) d = tiny
    c = 1 + aa2 / c
    if (Math.abs(c) < tiny) c = tiny
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-15) break
  }
  return h
}

function regIncBeta(a: number, b: number, x: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(
    lgammaExact(a + b) - lgammaExact(a) - lgammaExact(b) + a * Math.log(x) + b * Math.log(1 - x),
  )
  if (x < (a + 1) / (a + b + 2)) return (bt * betacf(a, b, x)) / a
  return 1 - (bt * betacf(b, a, 1 - x)) / b
}

export function studentTCritTwoSided(df: number, alpha: number): number {
  let lo = 0
  let hi = 1
  while (regIncBeta(0.5 * df, 0.5, df / (df + hi * hi)) > alpha) hi *= 2
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi)
    if (regIncBeta(0.5 * df, 0.5, df / (df + mid * mid)) > alpha) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

const GL8_X = [
  -0.9602898564975363,
  -0.7966664774136267,
  -0.5255324099163290,
  -0.1834346424956498,
  0.1834346424956498,
  0.5255324099163290,
  0.7966664774136267,
  0.9602898564975363,
] as const

const GL8_W = [
  0.1012285362903763,
  0.2223810344533745,
  0.3137066458778873,
  0.3626837833783620,
  0.3626837833783620,
  0.3137066458778873,
  0.2223810344533745,
  0.1012285362903763,
] as const

/** Exact two-sample two-sided noncentral-t power for equal group size `n >= 2` (`df = 2n - 2`). */
export function exactTwoSampleTPower(n: number, d: number, alpha = 0.05): number {
  if (n < 2) throw new Error('Two-sample t-test requires n >= 2 per group')
  const df = 2 * n - 2
  const k = n - 1
  const tCrit = studentTCritTwoSided(df, alpha)
  const delta = d * Math.sqrt(n / 2)
  const sqrtK = Math.sqrt(k)
  const lgK = lgammaExact(k)
  const yMin = Math.max(0, sqrtK - 10)
  const yMax = sqrtK + 10
  const nPanels = 32
  const h = (yMax - yMin) / nPanels
  const ln2 = Math.LN2
  let total = 0
  for (let p = 0; p < nPanels; p++) {
    const a = yMin + p * h
    const mid = a + 0.5 * h
    const half = 0.5 * h
    for (let q = 0; q < 8; q++) {
      const y = mid + half * GL8_X[q]!
      if (y <= 0) continue
      const logPdf = ln2 + (2 * k - 1) * Math.log(y) - y * y - lgK
      if (logPdf < -700) continue
      const tScaled = tCrit * (y / sqrtK)
      const pCond = normalCdf(-tScaled + delta) + normalCdf(-tScaled - delta)
      total += half * GL8_W[q]! * pCond * Math.exp(logPdf)
    }
  }
  return total
}

export function minNExactTwoSampleT(
  d: number,
  targetPower: number,
  alpha = 0.05,
): readonly [number, number] {
  for (let n = 2; n <= 5000; n++) {
    const pw = exactTwoSampleTPower(n, d, alpha)
    if (pw >= targetPower) return [n, pw]
  }
  return [5000, exactTwoSampleTPower(5000, d, alpha)]
}

function standardizedBivariateOls(
  x1: readonly number[],
  x2: readonly number[],
  y: readonly number[],
): readonly [number, number, number, number] | null {
  if (y.length < 4) return null
  if (sampleStd(x1) <= 1e-12 || sampleStd(x2) <= 1e-12 || sampleStd(y) <= 1e-12) return null
  const r12 = pearsonR(x1, x2)
  const det = 1 - r12 * r12
  if (det <= 1e-8) return null
  const r1y = pearsonR(x1, y)
  const r2y = pearsonR(x2, y)
  return [(r1y - r12 * r2y) / det, (r2y - r12 * r1y) / det, r12, 1 / det]
}

export function buildCallosotomyCorticalCov(kappa: number): Float64Array {
  const pts = canonical12ElectrodesUnitSphere()
  const rc = 0.82
  const cov = new Float64Array(144)
  for (let i = 0; i < 12; i++) {
    const hi = Math.floor(i / 6)
    const pi = pts[i]!
    const ri = [rc * pi[0], rc * pi[1], rc * pi[2]] as const
    for (let j = 0; j < 12; j++) {
      const hj = Math.floor(j / 6)
      const pj = pts[j]!
      const rj = [rc * pj[0], rc * pj[1], rc * pj[2]] as const
      if (i === j) {
        cov[i * 12 + j] = 1
      } else if (hi === hj) {
        const d = Math.hypot(ri[0] - rj[0], ri[1] - rj[1], ri[2] - rj[2])
        cov[i * 12 + j] = 0.8 * Math.exp(-d / 0.55)
      } else {
        const dHom = Math.hypot(ri[0] + rj[0], ri[1] - rj[1], ri[2] - rj[2])
        cov[i * 12 + j] = kappa * 0.6 * Math.exp(-dHom / 0.65)
      }
    }
  }
  return cov
}

// ============================================================================
// 6. FULL AUDIT RUNNER & MUTANT INJECTION INTERFACE
// ============================================================================

export interface IEegMutantOptions {
  readonly corruptDs4370HashMutant?: boolean
  readonly corruptCovOffDiagScale?: number
  readonly dropExternalPenaltyMutant?: boolean
  readonly swapEcogMonoBipolarMutant?: boolean
  readonly replaceEcogBipWithTimerevMutant?: boolean
  readonly swapPciStatesMutant?: boolean
  readonly disableEloretaInverseMutant?: boolean
  readonly injectKappa0CouplingMutant?: number
  readonly disableShuffleMutant?: boolean
}

export interface EcogStateMetrics {
  readonly minCholeskyDiag: number
  readonly corrVsCovMaxDiff: number
  readonly bInt8: number
  readonly eExt8: number
  readonly rawMargin8: number
  readonly uWhole8: number
  readonly iAp8: number
  readonly ssaCmi: number
  readonly wienerCmi: number
  readonly wienerFRoot: number
  readonly petzExpBound: number
  readonly laminarAutoCount: number
  readonly laminarCrossings: number
  readonly laminarNopenCrossings: number
}

export interface CallosotomyKappaRow {
  readonly kappa: number
  readonly iCortLr: number
  readonly bIntCortWhole: number
  readonly bIntCortHemiL: number
  readonly uCortWhole: number
  readonly uCortHemiL: number
  readonly iScalpLr: number
  readonly bIntScalpWhole: number
  readonly iEloretaLr: number
  readonly bIntEloretaWhole: number
  readonly iTikhonovMnLr: number
  readonly spuriousSuppressionRatio: number
  readonly pciLToRModel: number
}

export interface CallosotomySnrLambdaRow {
  readonly snr: number
  readonly lambda: number
  readonly kappa0IScalpLr: number
  readonly kappa0IEloretaLr: number
  readonly kappa1IScalpLr: number
  readonly kappa1IEloretaLr: number
  readonly scalpContrastRatio: number
  readonly eloretaContrastRatio: number
}

export interface PowerModalityRow {
  readonly modality: string
  readonly intactMean: number
  readonly callosotomyMean: number
  readonly empiricalMean: number
  readonly empiricalSd: number
  readonly empiricalCv: number
  readonly sdCvMatched: number
  readonly cohensD: number
  readonly n80ExactT: number
  readonly powerAtN80ExactT: number
  readonly n90ExactT: number
  readonly powerAtN90ExactT: number
  readonly n80AsympZ: number
  readonly n90AsympZ: number
  readonly nMinWilcoxonP05: number
  readonly rawUnscaledSd: number
  readonly rawUnscaledCohensD: number
  readonly rawUnscaledN80ExactT: number
  readonly rawUnscaledN90ExactT: number
}

export interface IntracranialECoGAuditResult {
  readonly mode: 'smoke' | 'full'
  readonly nShuffles: number
  readonly hashes: {
    readonly ds004370: string
    readonly ds005620Cov: string
    readonly ds005620Pci: string
    readonly ds002721: string
    readonly ds003751: string
  }
  readonly part1: {
    readonly subjectCount: number
    readonly meanAwakeMonoBInt: number
    readonly meanAwakeCarBInt: number
    readonly meanAwakeBipolarBInt: number
    readonly meanPropMonoBInt: number
    readonly meanPropCarBInt: number
    readonly meanPropBipolarBInt: number
    readonly meanAwakeMonoEExt: number
    readonly meanAwakeCarEExt: number
    readonly meanAwakeBipolarEExt: number
    readonly meanPropMonoEExt: number
    readonly meanPropCarEExt: number
    readonly meanPropBipolarEExt: number
    readonly meanAwakeMonoMargin: number
    readonly meanAwakeCarMargin: number
    readonly meanAwakeBipolarMargin: number
    readonly meanPropMonoMargin: number
    readonly meanPropCarMargin: number
    readonly meanPropBipolarMargin: number
    readonly meanAwakeMonoUWhole: number
    readonly meanAwakeCarUWhole: number
    readonly meanAwakeBipolarUWhole: number
    readonly meanPropMonoUWhole: number
    readonly meanPropCarUWhole: number
    readonly meanPropBipolarUWhole: number
    readonly positiveUAwakeMonoCount: number
    readonly positiveUAwakeBipolarCount: number
    readonly positiveUPropBipolarCount: number
    readonly meanAwakeMonoIAp: number
    readonly meanAwakeBipolarIAp: number
    readonly meanPropMonoIAp: number
    readonly meanPropBipolarIAp: number
    readonly meanAwakeSurrFourierBInt: number
    readonly meanAwakeSurrTimerevBInt: number
    readonly meanPropSurrFourierBInt: number
    readonly meanPropSurrTimerevBInt: number
    readonly wilcoxonAwakeMonoMinusBipBInt: WilcoxonResult
    readonly wilcoxonPropMonoMinusBipBInt: WilcoxonResult
    readonly wilcoxonBipAwakeMinusPropBInt: WilcoxonResult
    readonly wilcoxonBipAwakeMinusPropMargin: WilcoxonResult
    readonly wilcoxonMonoAwakeMinusPropMargin: WilcoxonResult
    readonly wilcoxonAwakeBipVsFourier: WilcoxonResult
    readonly wilcoxonAwakeBipVsTimerev: WilcoxonResult
    readonly wilcoxonPropBipVsFourier: WilcoxonResult
    readonly wilcoxonPropBipVsTimerev: WilcoxonResult
    readonly shuffles: {
      readonly obsAwakeBipEExt: number
      readonly shufAwakeBipEExtMean: number
      readonly pAwakeBipEExtLe: number
      readonly obsAwakeBipUWhole: number
      readonly shufAwakeBipUWholeMean: number
      readonly pAwakeBipUWholeGe: number
      readonly obsAwakeMonoEExt: number
      readonly shufAwakeMonoEExtMean: number
      readonly pAwakeMonoEExtLe: number
    }
    readonly subjects: readonly {
      readonly subjectId: string
      readonly awakeMono: EcogStateMetrics
      readonly awakeCar: EcogStateMetrics
      readonly awakeBipolar: EcogStateMetrics
      readonly propMono: EcogStateMetrics
      readonly propCar: EcogStateMetrics
      readonly propBipolar: EcogStateMetrics
    }[]
  }
  readonly part2: {
    readonly eloretaRelResid: number
    readonly leadFieldF3F4: number
    readonly leadFieldF3O2: number
    readonly ds5620Source: {
      readonly rawMeanAwakeBInt: number
      readonly rawMeanPropBInt: number
      readonly rawMeanAwakeILr: number
      readonly carMeanAwakeBInt: number
      readonly eloretaMeanAwakeBInt: number
      readonly eloretaMeanPropBInt: number
      readonly eloretaMeanAwakeEExt: number
      readonly eloretaMeanPropEExt: number
      readonly eloretaMeanAwakeMargin: number
      readonly eloretaMeanPropMargin: number
      readonly eloretaMeanAwakeILr: number
      readonly eloretaMeanPropILr: number
      readonly wilcoxonEloretaAwakeMinusPropMargin: WilcoxonResult
      readonly wilcoxonRawMinusEloretaAwakeILr: WilcoxonResult
    }
    readonly ds5620Pci: {
      readonly subjectCount: number
      readonly clean10Count: number
      readonly meanAwakePciFull: number
      readonly meanPropPciFull: number
      readonly dropCountFull: number
      readonly rocAucMannWhitneyFull: number
      readonly meanAwakePci40ms: number
      readonly meanPropPci40ms: number
      readonly dropCount40ms: number
      readonly rocAucMannWhitney40ms: number
      readonly meanAwakePciClean10: number
      readonly meanPropPciClean10: number
      readonly corrDeltaPciVsDeltaEloretaMargin: number
      readonly wilcoxonFull: WilcoxonResult
      readonly wilcoxon40ms: WilcoxonResult
      readonly wilcoxonClean10: WilcoxonResult
    }
    readonly ds2721Affective: {
      readonly subjectCount: number
      readonly totalTrials: number
      readonly rawMeanBaseILr: number
      readonly eloretaMeanBaseILr: number
      readonly eloretaMeanBaseBInt: number
      readonly eloretaMeanMusicBInt: number
      readonly wilcoxonRawMinusEloretaBaseILr: WilcoxonResult
      readonly meanBehRValAro: number
      readonly meanBehVif: number
      readonly neuralAxisAbsCos: number
      readonly meanFaaBetaVal: number
      readonly meanFaaBetaAro: number
      readonly meanBgBetaVal: number
      readonly meanBgBetaAro: number
      readonly meanAlphaBetaVal: number
      readonly meanAlphaBetaAro: number
      readonly wilcoxonFaaBetaVal: WilcoxonResult
      readonly wilcoxonBgBetaVal: WilcoxonResult
      readonly wilcoxonAlphaBetaAro: WilcoxonResult
    }
    readonly ds3751Dens: {
      readonly subjectCount: number
      readonly cleanScalpTrials: number
      readonly rawMeanBaseBInt: number
      readonly carMeanBaseBInt: number
      readonly eloretaMeanBaseBInt: number
      readonly rawMeanBaseILr: number
      readonly carMeanBaseILr: number
      readonly eloretaMeanBaseILr: number
      readonly minCholeskyDiagCar: number
      readonly wilcoxonRawMinusEloretaBaseILr: WilcoxonResult
      readonly meanBehRValAro: number
      readonly meanBehVif: number
      readonly meanFaaBetaVal: number
      readonly meanBgBetaVal: number
      readonly meanEmgBetaVal: number
      readonly wilcoxonFaaBetaVal: WilcoxonResult
      readonly wilcoxonBgBetaVal: WilcoxonResult
      readonly wilcoxonEmgBetaVal: WilcoxonResult
    }
  }
  readonly part3: {
    readonly pciIntactReference: number
    readonly pciIntactCv: number
    readonly kappaSweep: readonly CallosotomyKappaRow[]
    readonly snrLambdaGrid: readonly CallosotomySnrLambdaRow[]
    readonly clinicalPowerBounds: readonly PowerModalityRow[]
  }
  readonly invariants: {
    readonly pdMatricesChecked: number
    readonly globalMinCholeskyDiag: number
    readonly ssaMatricesChecked: number
    readonly globalMinSsaCmi: number
    readonly wienerMatricesChecked: number
    readonly globalMinWienerPetzGap: number
    readonly globalMaxWienerFRoot: number
    readonly laminarMatricesChecked: number
    readonly totalLaminarCrossings: number
    readonly totalNopenCrossings: number
    readonly scaleMatricesChecked: number
    readonly globalMaxCorrVsCovScaleErr: number
  }
}

export function runIntracranialEcogAuditTS(
  isSmoke: boolean,
  mutants: IEegMutantOptions = {},
): IntracranialECoGAuditResult {
  const nShuffles = isSmoke ? 20 : 100

  function loadPinned<T>(file: string, expectedSha: string, corrupt = false): readonly [T, string] {
    const raw = Buffer.from(readFileSync(resolve(EEG_DATA_DIR, file)))
    if (corrupt && raw.length > 0) raw[0] = raw[0]! ^ 0xff
    const actual = sha256Buffer(raw)
    if (actual !== expectedSha) {
      throw new Error(`SHA-256 pin mismatch for ${file}: got ${actual}, expected ${expectedSha}`)
    }
    return [JSON.parse(raw.toString('utf8')) as T, actual] as const
  }

  interface EcogMontageJson {
    readonly corr_ut: readonly number[]
    readonly var_uv2: readonly number[]
  }
  interface EcogStateJson {
    readonly monopolar: EcogMontageJson
    readonly car: EcogMontageJson
    readonly bipolar: EcogMontageJson
    readonly surrogates_8ch_cortical: {
      readonly fourier_bipolar_corr_ut: readonly number[]
      readonly timerev_bipolar_corr_ut: readonly number[]
    }
    readonly bandpower_bipolar_uv2: { readonly log_delta_to_alpha: number }
  }
  interface Ds4370Json {
    readonly subjects: readonly {
      readonly subject_id: string
      readonly hemisphere: string
      readonly total_channel_count: number
      readonly peripheral_channel_count: number
      readonly awake_spesclin: EcogStateJson
      readonly propofol_spesprop: EcogStateJson
    }[]
  }
  interface Ds5620CovJson {
    readonly subjects: readonly {
      readonly subject_id: string
      readonly awake_ec: {
        readonly channel_count: number
        readonly corr_ut: readonly number[]
        readonly corr_car_ut: readonly number[]
        readonly var_uv2: readonly number[]
      }
      readonly propofol_sedation: {
        readonly channel_count: number
        readonly corr_ut: readonly number[]
        readonly corr_car_ut: readonly number[]
        readonly var_uv2: readonly number[]
      }
    }[]
  }
  interface Ds5620PciJson {
    readonly subjects: readonly {
      readonly subject_id: string
      readonly awake_tms: PciStateJson
      readonly propofol_tms: PciStateJson
    }[]
  }
  interface Ds2721Json {
    readonly subjects: readonly {
      readonly subject_id: string
      readonly baseline_run1: { readonly corr_12x12_ut: readonly number[]; readonly var_uv2: readonly number[] }
      readonly music_pooled: { readonly corr_12x12_ut: readonly number[]; readonly var_uv2: readonly number[] }
      readonly trials: readonly (readonly number[])[]
    }[]
  }
  interface Ds3751Json {
    readonly subjects: readonly {
      readonly subject_id: string
      readonly baseline: {
        readonly corr_12x12_ut: readonly number[]
        readonly corr_12x12_car_ut: readonly number[]
        readonly var_uv2: readonly number[]
      }
      readonly trials: readonly (readonly number[])[]
      readonly trial_qc: readonly {
        readonly scalp_artifact_rejected: boolean
        readonly emg1_artifact_rejected: boolean
        readonly emg2_artifact_rejected: boolean
      }[]
    }[]
  }

  const [j4370, h4370] = loadPinned<Ds4370Json>(
    'ds004370-intracranial-ecog.json',
    PIN_DS004370_SHA256,
    Boolean(mutants.corruptDs4370HashMutant),
  )
  const [j5620Cov, h5620Cov] = loadPinned<Ds5620CovJson>(
    'ds005620-propofol-full-cov.json',
    PIN_DS005620_COV_SHA256,
  )
  const [j5620Pci, h5620Pci] = loadPinned<Ds5620PciJson>(
    'ds005620-tms-pci.json',
    PIN_DS005620_PCI_SHA256,
  )
  const [j2721, h2721] = loadPinned<Ds2721Json>('ds002721-affective-full.json', PIN_DS002721_SHA256)
  const [j3751, h3751] = loadPinned<Ds3751Json>('ds003751-dens-affective.json', PIN_DS003751_SHA256)

  let pdChecked = 0
  let minChol = Number.POSITIVE_INFINITY
  let ssaChecked = 0
  let minSsa = Number.POSITIVE_INFINITY
  let wienerChecked = 0
  let minWpGap = Number.POSITIVE_INFINITY
  let maxWpF = 0
  let laminarChecked = 0
  let totalLaminarCrossings = 0
  let totalNopenCrossings = 0
  let scaleChecked = 0
  let maxScaleErr = 0

  const offScale = mutants.corruptCovOffDiagScale ?? 1
  const dropExt = Boolean(mutants.dropExternalPenaltyMutant)

  function evalEcogMatrix(corrUt: readonly number[], vars: readonly number[], p: number): EcogStateMetrics {
    const corr = utToCorrMatrix(corrUt, p)
    const cov = corrAndVarToCovMatrix(corrUt, vars, p, offScale)
    const cRes = choleskyLower(corr, p)
    if (cRes === null) throw new Error('ds004370 corr must be strictly PD')
    if (choleskyLower(cov, p) === null) throw new Error('ds004370 cov must be strictly PD')
    const cort = [0, 1, 2, 3, 4, 5, 6, 7]
    const ant = [0, 1, 2, 3]
    const post = [4, 5, 6, 7]
    const periph = Array.from({ length: p - 8 }, (_, i) => i + 8)

    const bCorr = exactMinBipartitionMI(corr, p, cort)
    const bCov = exactMinBipartitionMI(cov, p, cort)
    const eCorr = gaussianMI(corr, p, cort, periph)
    const eCov = gaussianMI(cov, p, cort, periph)
    const iApCorr = gaussianMI(corr, p, ant, post)
    const iApCov = gaussianMI(cov, p, ant, post)
    const scaleErr = Math.max(Math.abs(bCorr - bCov), Math.abs(eCorr - eCov), Math.abs(iApCorr - iApCov))
    const ssaCmi = gaussianCMI(corr, p, [0, 1], [6, 7], [2, 3, 4, 5])
    const [wCmi, wFRoot, pBound] = gaussianWienerPetzFidelity(corr, p, [0, 1, 6, 7], [2, 3, 4, 5], periph)
    const [lAuto, lCross, , lNopen] = laminarSubsetAudit(corr, p, cort, periph, 0.02, dropExt)

    pdChecked++
    minChol = Math.min(minChol, cRes[1])
    ssaChecked++
    minSsa = Math.min(minSsa, ssaCmi)
    wienerChecked++
    minWpGap = Math.min(minWpGap, wFRoot - pBound)
    maxWpF = Math.max(maxWpF, wFRoot)
    laminarChecked++
    totalLaminarCrossings += lCross
    totalNopenCrossings += lNopen
    scaleChecked++
    maxScaleErr = Math.max(maxScaleErr, scaleErr)

    return {
      minCholeskyDiag: cRes[1],
      corrVsCovMaxDiff: scaleErr,
      bInt8: bCorr,
      eExt8: eCorr,
      rawMargin8: bCorr - eCorr,
      uWhole8: gradedUnity(bCorr, eCorr),
      iAp8: iApCorr,
      ssaCmi,
      wienerCmi: wCmi,
      wienerFRoot: wFRoot,
      petzExpBound: pBound,
      laminarAutoCount: lAuto,
      laminarCrossings: lCross,
      laminarNopenCrossings: lNopen,
    }
  }

  // PART 1: ds004370 Intracranial ECoG
  const ecogSubs: {
    readonly subjectId: string
    readonly awakeMono: EcogStateMetrics
    readonly awakeCar: EcogStateMetrics
    readonly awakeBipolar: EcogStateMetrics
    readonly propMono: EcogStateMetrics
    readonly propCar: EcogStateMetrics
    readonly propBipolar: EcogStateMetrics
    readonly awSf: number
    readonly awSt: number
    readonly prSf: number
    readonly prSt: number
  }[] = []
  const ecogAwBipCorrs: (readonly [Float64Array, number])[] = []
  const ecogAwMonoCorrs: (readonly [Float64Array, number])[] = []
  const cort8 = [0, 1, 2, 3, 4, 5, 6, 7]

  for (const sub of j4370.subjects) {
    const p = sub.total_channel_count
    const aw = sub.awake_spesclin
    const pr = sub.propofol_spesprop
    const awMonoRaw = evalEcogMatrix(aw.monopolar.corr_ut, aw.monopolar.var_uv2, p)
    const awCar = evalEcogMatrix(aw.car.corr_ut, aw.car.var_uv2, p)
    const awBipRaw = evalEcogMatrix(aw.bipolar.corr_ut, aw.bipolar.var_uv2, p)
    const prMono = evalEcogMatrix(pr.monopolar.corr_ut, pr.monopolar.var_uv2, p)
    const prCar = evalEcogMatrix(pr.car.corr_ut, pr.car.var_uv2, p)
    const prBip = evalEcogMatrix(pr.bipolar.corr_ut, pr.bipolar.var_uv2, p)

    const awMono = mutants.swapEcogMonoBipolarMutant ? awBipRaw : awMonoRaw
    const awBip = mutants.swapEcogMonoBipolarMutant ? awMonoRaw : awBipRaw

    ecogAwBipCorrs.push([utToCorrMatrix(aw.bipolar.corr_ut, p), p])
    ecogAwMonoCorrs.push([utToCorrMatrix(aw.monopolar.corr_ut, p), p])

    const smAwF = utToCorrMatrix(aw.surrogates_8ch_cortical.fourier_bipolar_corr_ut, 8)
    const smAwT = utToCorrMatrix(aw.surrogates_8ch_cortical.timerev_bipolar_corr_ut, 8)
    const smPrF = utToCorrMatrix(pr.surrogates_8ch_cortical.fourier_bipolar_corr_ut, 8)
    const smPrT = utToCorrMatrix(pr.surrogates_8ch_cortical.timerev_bipolar_corr_ut, 8)
    for (const sm of [smAwF, smAwT, smPrF, smPrT]) {
      const c = choleskyLower(sm, 8)
      if (c === null) throw new Error('Surrogate matrix must be PD')
      pdChecked++
      minChol = Math.min(minChol, c[1])
    }
    ecogSubs.push({
      subjectId: sub.subject_id,
      awakeMono: awMono,
      awakeCar: awCar,
      awakeBipolar: awBip,
      propMono: prMono,
      propCar: prCar,
      propBipolar: prBip,
      awSf: exactMinBipartitionMI(smAwF, 8, cort8),
      awSt: exactMinBipartitionMI(smAwT, 8, cort8),
      prSf: exactMinBipartitionMI(smPrF, 8, cort8),
      prSt: exactMinBipartitionMI(smPrT, 8, cort8),
    })
  }

  const awMonoBInt = ecogSubs.map(s => s.awakeMono.bInt8)
  const awCarBInt = ecogSubs.map(s => s.awakeCar.bInt8)
  const awBipBInt = ecogSubs.map(s =>
    mutants.replaceEcogBipWithTimerevMutant ? s.awSt : s.awakeBipolar.bInt8,
  )
  const prMonoBInt = ecogSubs.map(s => s.propMono.bInt8)
  const prCarBInt = ecogSubs.map(s => s.propCar.bInt8)
  const prBipBInt = ecogSubs.map(s => s.propBipolar.bInt8)

  const awMonoEExt = ecogSubs.map(s => s.awakeMono.eExt8)
  const awCarEExt = ecogSubs.map(s => s.awakeCar.eExt8)
  const awBipEExt = ecogSubs.map(s => s.awakeBipolar.eExt8)
  const prMonoEExt = ecogSubs.map(s => s.propMono.eExt8)
  const prCarEExt = ecogSubs.map(s => s.propCar.eExt8)
  const prBipEExt = ecogSubs.map(s => s.propBipolar.eExt8)

  const awMonoMargin = ecogSubs.map(s => s.awakeMono.rawMargin8)
  const awCarMargin = ecogSubs.map(s => s.awakeCar.rawMargin8)
  const awBipMargin = ecogSubs.map(s => s.awakeBipolar.rawMargin8)
  const prMonoMargin = ecogSubs.map(s => s.propMono.rawMargin8)
  const prCarMargin = ecogSubs.map(s => s.propCar.rawMargin8)
  const prBipMargin = ecogSubs.map(s => s.propBipolar.rawMargin8)

  const awMonoU = ecogSubs.map(s => s.awakeMono.uWhole8)
  const awCarU = ecogSubs.map(s => s.awakeCar.uWhole8)
  const awBipU = ecogSubs.map(s => s.awakeBipolar.uWhole8)
  const prMonoU = ecogSubs.map(s => s.propMono.uWhole8)
  const prCarU = ecogSubs.map(s => s.propCar.uWhole8)
  const prBipU = ecogSubs.map(s => s.propBipolar.uWhole8)

  const awMonoIAp = ecogSubs.map(s => s.awakeMono.iAp8)
  const awBipIAp = ecogSubs.map(s => s.awakeBipolar.iAp8)
  const prMonoIAp = ecogSubs.map(s => s.propMono.iAp8)
  const prBipIAp = ecogSubs.map(s => s.propBipolar.iAp8)

  const awSf = ecogSubs.map(s => s.awSf)
  const awSt = ecogSubs.map(s => s.awSt)
  const prSf = ecogSubs.map(s => s.prSf)
  const prSt = ecogSubs.map(s => s.prSt)

  const rngEcog = DetRng.fromStream(0x4370c70001n, 1n)
  const obsAwBipEExt = meanArr(awBipEExt)
  const obsAwBipU = meanArr(awBipU)
  const obsAwMonoEExt = meanArr(awMonoEExt)
  let shufBipEExtSum = 0
  let shufBipUSum = 0
  let shufMonoEExtSum = 0
  let leBipEExt = 0
  let geBipU = 0
  let leMonoEExt = 0
  for (let sh = 0; sh < nShuffles; sh++) {
    let sBe = 0
    let sBu = 0
    let sMe = 0
    for (let sIdx = 0; sIdx < ecogSubs.length; sIdx++) {
      const [bmat, p] = ecogAwBipCorrs[sIdx]!
      const [mmat] = ecogAwMonoCorrs[sIdx]!
      const perm = fisherYatesPerm(p, rngEcog, Boolean(mutants.disableShuffleMutant))
      const sc = perm.slice(0, 8)
      const sp = perm.slice(8, p)
      const bi = exactMinBipartitionMI(bmat, p, sc)
      const ee = gaussianMI(bmat, p, sc, sp)
      sBe += ee
      sBu += gradedUnity(bi, ee)
      sMe += gaussianMI(mmat, p, sc, sp)
    }
    const mBe = sBe / ecogSubs.length
    const mBu = sBu / ecogSubs.length
    const mMe = sMe / ecogSubs.length
    shufBipEExtSum += mBe
    shufBipUSum += mBu
    shufMonoEExtSum += mMe
    if (mBe <= obsAwBipEExt + 1e-12) leBipEExt++
    if (mBu >= obsAwBipU - 1e-12) geBipU++
    if (mMe <= obsAwMonoEExt + 1e-12) leMonoEExt++
  }

  // PART 2: 3-Shell Spherical-Head Lead-Field & eLORETA Inverse
  const lf12 = buildThreeShellLeadField12x12()
  const eloretaLambda = 0.05
  const [wEloretaTrue, eloretaRelResid] = buildEloretaOperator(lf12, 12, eloretaLambda, 40)
  const eye12 = new Float64Array(144)
  for (let i = 0; i < 12; i++) eye12[i * 12 + i] = 1
  const wEloreta12 = mutants.disableEloretaInverseMutant ? eye12 : wEloretaTrue
  const wMn12 = buildTikhonovMnOperator(lf12, 12, eloretaLambda)

  const scalp12 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  const left6 = [0, 1, 2, 3, 4, 5]
  const right6 = [6, 7, 8, 9, 10, 11]
  const core8 = [0, 2, 4, 5, 6, 8, 10, 11]

  // 2A: ds005620 Propofol Source Audit
  const p2aRawAwBInt: number[] = []
  const p2aRawPrBInt: number[] = []
  const p2aCarAwBInt: number[] = []
  const p2aRawAwILr: number[] = []
  const p2aSrcAwBInt: number[] = []
  const p2aSrcPrBInt: number[] = []
  const p2aSrcAwEExt: number[] = []
  const p2aSrcPrEExt: number[] = []
  const p2aSrcAwMargin: number[] = []
  const p2aSrcPrMargin: number[] = []
  const p2aSrcAwILr: number[] = []
  const p2aSrcPrILr: number[] = []
  const ds5620MarginById = new Map<string, readonly [number, number]>()

  for (const sub of j5620Cov.subjects) {
    const p = sub.awake_ec.channel_count
    const periph = Array.from({ length: p - 12 }, (_, i) => i + 12)
    const outerCore = [1, 3, 7, 9, ...periph]

    const eval5620 = (st: typeof sub.awake_ec) => {
      const covRaw = corrAndVarToCovMatrix(st.corr_ut, st.var_uv2, p)
      const corrCar = utToCorrMatrix(st.corr_car_ut, p)
      const corrSrc = covToCorrMatrix(applySourceInverseToCov(wEloreta12, covRaw, p), p)
      const cRes = choleskyLower(corrSrc, p)
      if (cRes === null) throw new Error('eLORETA source corr must be PD')
      pdChecked++
      minChol = Math.min(minChol, cRes[1])
      const ssa = gaussianCMI(corrSrc, p, [0, 1, 2], [6, 7, 8], [3, 4, 5, 9, 10, 11])
      ssaChecked++
      minSsa = Math.min(minSsa, ssa)
      const [, fr, pb] = gaussianWienerPetzFidelity(
        corrSrc,
        p,
        [0, 2, 4, 6, 8, 10],
        [1, 3, 5, 7, 9, 11],
        periph,
      )
      wienerChecked++
      minWpGap = Math.min(minWpGap, fr - pb)
      maxWpF = Math.max(maxWpF, fr)
      const [, lc, , nc] = laminarSubsetAudit(corrSrc, p, core8, outerCore, 0.05, dropExt)
      laminarChecked++
      totalLaminarCrossings += lc
      totalNopenCrossings += nc

      const bRaw = exactMinBipartitionMI(covRaw, p, scalp12)
      const iLrRaw = gaussianMI(covRaw, p, left6, right6)
      const bCar = exactMinBipartitionMI(corrCar, p, scalp12)
      const bSrc = exactMinBipartitionMI(corrSrc, p, scalp12)
      const eSrc = gaussianMI(corrSrc, p, scalp12, periph)
      const iLrSrc = gaussianMI(corrSrc, p, left6, right6)
      return { bRaw, iLrRaw, bCar, bSrc, eSrc, mSrc: bSrc - eSrc, iLrSrc }
    }
    const rAw = eval5620(sub.awake_ec)
    const rPr = eval5620(sub.propofol_sedation)
    p2aRawAwBInt.push(rAw.bRaw)
    p2aRawPrBInt.push(rPr.bRaw)
    p2aCarAwBInt.push(rAw.bCar)
    p2aRawAwILr.push(rAw.iLrRaw)
    p2aSrcAwBInt.push(rAw.bSrc)
    p2aSrcPrBInt.push(rPr.bSrc)
    p2aSrcAwEExt.push(rAw.eSrc)
    p2aSrcPrEExt.push(rPr.eSrc)
    p2aSrcAwMargin.push(rAw.mSrc)
    p2aSrcPrMargin.push(rPr.mSrc)
    p2aSrcAwILr.push(rAw.iLrSrc)
    p2aSrcPrILr.push(rPr.iLrSrc)
    ds5620MarginById.set(sub.subject_id, [rAw.mSrc, rPr.mSrc])
  }

  // 2B: ds005620 TMS-EEG PCI_st
  const pciAwFull: number[] = []
  const pciPrFull: number[] = []
  const pciAw40: number[] = []
  const pciPr40: number[] = []
  const pciAwClean10: number[] = []
  const pciPrClean10: number[] = []
  const overlapDeltaPci: number[] = []
  const overlapDeltaSrcMargin: number[] = []

  for (const sub of j5620Pci.subjects) {
    const awState = mutants.swapPciStatesMutant ? sub.propofol_tms : sub.awake_tms
    const prState = mutants.swapPciStatesMutant ? sub.awake_tms : sub.propofol_tms
    const [awF] = computePciStState(awState, 0)
    const [prF] = computePciStState(prState, 0)
    const [aw40] = computePciStState(awState, 3)
    const [pr40] = computePciStState(prState, 3)
    pciAwFull.push(awF)
    pciPrFull.push(prF)
    pciAw40.push(aw40)
    pciPr40.push(pr40)
    // Objective QA criterion derived directly from archive fields (zero hardcoded IDs)
    const isClean10 = sub.awake_tms.n_trials_kept >= 49 && sub.awake_tms.gmfp_base_uv <= 1.2
    if (isClean10) {
      pciAwClean10.push(awF)
      pciPrClean10.push(prF)
    }
    const mPair = ds5620MarginById.get(sub.subject_id)
    if (mPair) {
      overlapDeltaPci.push(awF - prF)
      overlapDeltaSrcMargin.push(mPair[0] - mPair[1])
    }
  }

  // 2C: ds002721 Affective Music EEG
  const p2cRawBaseILr: number[] = []
  const p2cSrcBaseILr: number[] = []
  const p2cSrcBaseBInt: number[] = []
  const p2cSrcMusBInt: number[] = []
  const d2721FaaBVal: number[] = []
  const d2721FaaBAro: number[] = []
  const d2721BgBVal: number[] = []
  const d2721BgBAro: number[] = []
  const d2721AlphaBVal: number[] = []
  const d2721AlphaBAro: number[] = []
  const d2721BehR: number[] = []
  const d2721BehVif: number[] = []
  let d2721TotalTrials = 0

  for (const sub of j2721.subjects) {
    const covB = corrAndVarToCovMatrix(sub.baseline_run1.corr_12x12_ut, sub.baseline_run1.var_uv2, 12)
    const covM = corrAndVarToCovMatrix(sub.music_pooled.corr_12x12_ut, sub.music_pooled.var_uv2, 12)
    const srcB = covToCorrMatrix(applySourceInverseToCov(wEloreta12, covB, 12), 12)
    const srcM = covToCorrMatrix(applySourceInverseToCov(wEloreta12, covM, 12), 12)
    for (const sm of [srcB, srcM]) {
      const c = choleskyLower(sm, 12)
      if (c === null) throw new Error('ds002721 eLORETA corr must be PD')
      pdChecked++
      minChol = Math.min(minChol, c[1])
      ssaChecked++
      minSsa = Math.min(minSsa, gaussianCMI(sm, 12, [0, 1, 2], [6, 7, 8], [3, 4, 5, 9, 10, 11]))
      const [, lc, , nc] = laminarSubsetAudit(sm, 12, core8, [1, 3, 7, 9], 0.05, dropExt)
      laminarChecked++
      totalLaminarCrossings += lc
      totalNopenCrossings += nc
    }
    p2cRawBaseILr.push(gaussianMI(covB, 12, left6, right6))
    p2cSrcBaseILr.push(gaussianMI(srcB, 12, left6, right6))
    p2cSrcBaseBInt.push(exactMinBipartitionMI(srcB, 12, scalp12))
    p2cSrcMusBInt.push(exactMinBipartitionMI(srcM, 12, scalp12))

    d2721TotalTrials += sub.trials.length
    const vVal: number[] = []
    const vAro: number[] = []
    const vFaa: number[] = []
    const vBg: number[] = []
    const vAlpha: number[] = []
    for (const row of sub.trials) {
      vVal.push(row[2]!)
      vAro.push(row[3]!)
      vFaa.push(row[11]! - row[10]!)
      vBg.push(0.5 * (row[12]! + row[13]!))
      vAlpha.push(0.5 * (row[10]! + row[11]!))
    }
    const rFaa = standardizedBivariateOls(vVal, vAro, vFaa)
    if (rFaa) {
      d2721FaaBVal.push(rFaa[0])
      d2721FaaBAro.push(rFaa[1])
      d2721BehR.push(rFaa[2])
      d2721BehVif.push(rFaa[3])
    }
    const rBg = standardizedBivariateOls(vVal, vAro, vBg)
    if (rBg) {
      d2721BgBVal.push(rBg[0])
      d2721BgBAro.push(rBg[1])
    }
    const rAl = standardizedBivariateOls(vVal, vAro, vAlpha)
    if (rAl) {
      d2721AlphaBVal.push(rAl[0])
      d2721AlphaBAro.push(rAl[1])
    }
  }
  const d2721AxisCos = (() => {
    const mv = [meanArr(d2721FaaBVal), meanArr(d2721BgBVal), meanArr(d2721AlphaBVal)]
    const ma = [meanArr(d2721FaaBAro), meanArr(d2721BgBAro), meanArr(d2721AlphaBAro)]
    const dot = mv[0]! * ma[0]! + mv[1]! * ma[1]! + mv[2]! * ma[2]!
    const nv = Math.hypot(mv[0]!, mv[1]!, mv[2]!)
    const na = Math.hypot(ma[0]!, ma[1]!, ma[2]!)
    return nv > 1e-12 && na > 1e-12 ? Math.abs(dot / (nv * na)) : 0
  })()

  // 2D: ds003751 DENS Affective EEG
  const p2dRawBInt: number[] = []
  const p2dCarBInt: number[] = []
  const p2dSrcBInt: number[] = []
  const p2dRawILr: number[] = []
  const p2dCarILr: number[] = []
  const p2dSrcILr: number[] = []
  const d3751FaaBVal: number[] = []
  const d3751BgBVal: number[] = []
  const d3751EmgBVal: number[] = []
  const d3751BehR: number[] = []
  const d3751BehVif: number[] = []
  let d3751CleanTrials = 0
  let d3751MinCholCar = Number.POSITIVE_INFINITY

  for (const sub of j3751.subjects) {
    const covRaw = corrAndVarToCovMatrix(sub.baseline.corr_12x12_ut, sub.baseline.var_uv2, 12)
    const corrCar = utToCorrMatrix(sub.baseline.corr_12x12_car_ut, 12)
    const cCar = choleskyLower(corrCar, 12)
    if (cCar === null) throw new Error('ds003751 CAR corr must be PD')
    d3751MinCholCar = Math.min(d3751MinCholCar, cCar[1])
    const srcCorr = covToCorrMatrix(applySourceInverseToCov(wEloreta12, covRaw, 12), 12)
    const c = choleskyLower(srcCorr, 12)
    if (c === null) throw new Error('ds003751 eLORETA corr must be PD')
    pdChecked++
    minChol = Math.min(minChol, c[1])
    ssaChecked++
    minSsa = Math.min(minSsa, gaussianCMI(srcCorr, 12, [0, 1, 2], [6, 7, 8], [3, 4, 5, 9, 10, 11]))
    const [, lc, , nc] = laminarSubsetAudit(srcCorr, 12, core8, [1, 3, 7, 9], 0.05, dropExt)
    laminarChecked++
    totalLaminarCrossings += lc
    totalNopenCrossings += nc

    p2dRawBInt.push(exactMinBipartitionMI(covRaw, 12, scalp12))
    p2dCarBInt.push(exactMinBipartitionMI(corrCar, 12, scalp12))
    p2dSrcBInt.push(exactMinBipartitionMI(srcCorr, 12, scalp12))
    p2dRawILr.push(gaussianMI(covRaw, 12, left6, right6))
    p2dCarILr.push(gaussianMI(corrCar, 12, left6, right6))
    p2dSrcILr.push(gaussianMI(srcCorr, 12, left6, right6))

    const vVal: number[] = []
    const vAro: number[] = []
    const vFaa: number[] = []
    const vBg: number[] = []
    const eVal: number[] = []
    const eAro: number[] = []
    const vEmg: number[] = []
    for (let i = 0; i < sub.trials.length; i++) {
      const row = sub.trials[i]!
      const qc = sub.trial_qc[i]!
      if (!qc.scalp_artifact_rejected) {
        d3751CleanTrials++
        vVal.push(row[2]!)
        vAro.push(row[3]!)
        vFaa.push(row[7]! - row[6]!)
        vBg.push(0.5 * (row[8]! + row[9]!))
      }
      if (!qc.emg1_artifact_rejected && !qc.emg2_artifact_rejected) {
        eVal.push(row[2]!)
        eAro.push(row[3]!)
        vEmg.push(0.5 * (row[12]! + row[13]!))
      }
    }
    const rFaa = standardizedBivariateOls(vVal, vAro, vFaa)
    if (rFaa) {
      d3751FaaBVal.push(rFaa[0])
      d3751BehR.push(rFaa[2])
      d3751BehVif.push(rFaa[3])
    }
    const rBg = standardizedBivariateOls(vVal, vAro, vBg)
    if (rBg) d3751BgBVal.push(rBg[0])
    const rEmg = standardizedBivariateOls(eVal, eAro, vEmg)
    if (rEmg) d3751EmgBVal.push(rEmg[0])
  }

  // PART 3: Split-Brain Callosotomy Forward/Inverse & Clinical Power Bounds
  const lfT12 = transpose(lf12, 12, 12)
  const kappas = [1.0, 0.5, 0.25, 0.1, 0.05, 0.0]
  const baselineSnr = 20.0
  const pciIntactRef = meanArr(pciAwFull)
  const pciIntactCv = sampleStd(pciAwFull) / Math.max(1e-12, pciIntactRef)

  const forwardScalpCov = (sigmaCort: Float64Array, snr: number): Float64Array => {
    const sScalp = matmul(matmul(lf12, sigmaCort, 12, 12, 12), lfT12, 12, 12, 12)
    let tr = 0
    for (let i = 0; i < 12; i++) tr += sScalp[i * 12 + i]!
    const noiseVar = tr / 12 / snr
    for (let i = 0; i < 12; i++) sScalp[i * 12 + i] = sScalp[i * 12 + i]! + noiseVar
    return sScalp
  }

  const kappaSweep: CallosotomyKappaRow[] = []
  for (const rawKappa of kappas) {
    const kappa = rawKappa === 0 && mutants.injectKappa0CouplingMutant ? mutants.injectKappa0CouplingMutant : rawKappa
    const sCort = buildCallosotomyCorticalCov(kappa)
    const cRes = choleskyLower(sCort, 12)
    if (cRes === null) throw new Error('Callosotomy cortical cov must be PD')
    pdChecked++
    minChol = Math.min(minChol, cRes[1])

    const sScalp = forwardScalpCov(sCort, baselineSnr)
    const sEloreta = applySourceInverseToCov(wEloreta12, sScalp, 12)
    const sMn = applySourceInverseToCov(wMn12, sScalp, 12)

    const iCortLr = gaussianMI(sCort, 12, left6, right6)
    const bCortWhole = exactMinBipartitionMI(sCort, 12, scalp12)
    const bCortHL = exactMinBipartitionMI(sCort, 12, left6)
    const iScalpLr = gaussianMI(sScalp, 12, left6, right6)
    const bScalpWhole = exactMinBipartitionMI(sScalp, 12, scalp12)
    const iEloretaLr = gaussianMI(sEloreta, 12, left6, right6)
    const bEloretaWhole = exactMinBipartitionMI(sEloreta, 12, scalp12)
    const iMnLr = gaussianMI(sMn, 12, left6, right6)

    kappaSweep.push({
      kappa: rawKappa,
      iCortLr,
      bIntCortWhole: bCortWhole,
      bIntCortHemiL: bCortHL,
      uCortWhole: gradedUnity(bCortWhole, 0),
      uCortHemiL: gradedUnity(bCortHL, iCortLr),
      iScalpLr,
      bIntScalpWhole: bScalpWhole,
      iEloretaLr,
      bIntEloretaWhole: bEloretaWhole,
      iTikhonovMnLr: iMnLr,
      spuriousSuppressionRatio: iScalpLr > 1e-12 ? iEloretaLr / iScalpLr : 0,
      pciLToRModel: (pciIntactRef * (kappa * kappa)) / (kappa * kappa + 0.08),
    })
  }

  const snrGrid = [5, 10, 20, 50]
  const lamGrid = [0.005, 0.02, 0.05, 0.15]
  const sCortK0 = buildCallosotomyCorticalCov(0)
  const sCortK1 = buildCallosotomyCorticalCov(1)
  const snrLambdaGrid: CallosotomySnrLambdaRow[] = []
  for (const snr of snrGrid) {
    const sc0 = forwardScalpCov(sCortK0, snr)
    const sc1 = forwardScalpCov(sCortK1, snr)
    const iSc0 = gaussianMI(sc0, 12, left6, right6)
    const iSc1 = gaussianMI(sc1, 12, left6, right6)
    for (const lam of lamGrid) {
      const [wE] = buildEloretaOperator(lf12, 12, lam, 40)
      const wUse = mutants.disableEloretaInverseMutant ? eye12 : wE
      const iE0 = gaussianMI(applySourceInverseToCov(wUse, sc0, 12), 12, left6, right6)
      const iE1 = gaussianMI(applySourceInverseToCov(wUse, sc1, 12), 12, left6, right6)
      snrLambdaGrid.push({
        snr,
        lambda: lam,
        kappa0IScalpLr: iSc0,
        kappa0IEloretaLr: iE0,
        kappa1IScalpLr: iSc1,
        kappa1IEloretaLr: iE1,
        scalpContrastRatio: iSc1 / Math.max(1e-12, iSc0),
        eloretaContrastRatio: iE1 / Math.max(1e-12, iE0),
      })
    }
  }

  const c80 = 2 * (1.959963984540054 + 0.8416212335729143) ** 2
  const c90 = 2 * (1.959963984540054 + 1.2815515655446004) ** 2
  const alphaTwoSided = 0.05
  const nMinWilcoxonP05 = 4
  const rK1 = kappaSweep[0]!
  const rK0 = kappaSweep[5]!
  const empScalpMean = meanArr(p2aRawAwILr)
  const empScalpSd = sampleStd(p2aRawAwILr)
  const empEloretaMean = meanArr(p2aSrcAwILr)
  const empEloretaSd = sampleStd(p2aSrcAwILr)
  const empPciMean = pciIntactRef
  const empPciSd = sampleStd(pciAwFull)
  const empEcogMean = meanArr(awBipIAp)
  const empEcogSd = sampleStd(awBipIAp)

  const mkPower = (
    modality: string,
    m1: number,
    m0: number,
    empMean: number,
    empSd: number,
  ): PowerModalityRow => {
    const empCv = empSd / Math.max(1e-12, empMean)
    const sdCvMatched = empCv * Math.max(1e-12, m1)
    const deltaMean = Math.abs(m1 - m0)
    const dCv = deltaMean / Math.max(1e-12, sdCvMatched)
    const [n80T, pow80T] = minNExactTwoSampleT(dCv, 0.8, alphaTwoSided)
    const [n90T, pow90T] = minNExactTwoSampleT(dCv, 0.9, alphaTwoSided)
    const n80Z = Math.max(2, Math.ceil(c80 / (dCv * dCv)))
    const n90Z = Math.max(2, Math.ceil(c90 / (dCv * dCv)))

    const dRaw = deltaMean / Math.max(1e-12, empSd)
    const [n80RawT] = minNExactTwoSampleT(dRaw, 0.8, alphaTwoSided)
    const [n90RawT] = minNExactTwoSampleT(dRaw, 0.9, alphaTwoSided)
    return {
      modality,
      intactMean: m1,
      callosotomyMean: m0,
      empiricalMean: empMean,
      empiricalSd: empSd,
      empiricalCv: empCv,
      sdCvMatched,
      cohensD: dCv,
      n80ExactT: n80T,
      powerAtN80ExactT: pow80T,
      n90ExactT: n90T,
      powerAtN90ExactT: pow90T,
      n80AsympZ: n80Z,
      n90AsympZ: n90Z,
      nMinWilcoxonP05,
      rawUnscaledSd: empSd,
      rawUnscaledCohensD: dRaw,
      rawUnscaledN80ExactT: n80RawT,
      rawUnscaledN90ExactT: n90RawT,
    }
  }

  const clinicalPowerBounds: PowerModalityRow[] = [
    mkPower('raw_scalp_resting_i_lr', rK1.iScalpLr, rK0.iScalpLr, empScalpMean, empScalpSd),
    mkPower(
      'eloreta_source_resting_i_lr',
      rK1.iEloretaLr,
      rK0.iEloretaLr,
      empEloretaMean,
      empEloretaSd,
    ),
    mkPower(
      'lateralized_tms_eeg_pci_l_to_r',
      rK1.pciLToRModel,
      rK0.pciLToRModel,
      empPciMean,
      empPciSd,
    ),
    mkPower('direct_intracranial_ecog_i_lr', rK1.iCortLr, rK0.iCortLr, empEcogMean, empEcogSd),
  ]

  return {
    mode: isSmoke ? 'smoke' : 'full',
    nShuffles,
    hashes: {
      ds004370: h4370,
      ds005620Cov: h5620Cov,
      ds005620Pci: h5620Pci,
      ds002721: h2721,
      ds003751: h3751,
    },
    part1: {
      subjectCount: ecogSubs.length,
      meanAwakeMonoBInt: meanArr(awMonoBInt),
      meanAwakeCarBInt: meanArr(awCarBInt),
      meanAwakeBipolarBInt: meanArr(awBipBInt),
      meanPropMonoBInt: meanArr(prMonoBInt),
      meanPropCarBInt: meanArr(prCarBInt),
      meanPropBipolarBInt: meanArr(prBipBInt),
      meanAwakeMonoEExt: meanArr(awMonoEExt),
      meanAwakeCarEExt: meanArr(awCarEExt),
      meanAwakeBipolarEExt: meanArr(awBipEExt),
      meanPropMonoEExt: meanArr(prMonoEExt),
      meanPropCarEExt: meanArr(prCarEExt),
      meanPropBipolarEExt: meanArr(prBipEExt),
      meanAwakeMonoMargin: meanArr(awMonoMargin),
      meanAwakeCarMargin: meanArr(awCarMargin),
      meanAwakeBipolarMargin: meanArr(awBipMargin),
      meanPropMonoMargin: meanArr(prMonoMargin),
      meanPropCarMargin: meanArr(prCarMargin),
      meanPropBipolarMargin: meanArr(prBipMargin),
      meanAwakeMonoUWhole: meanArr(awMonoU),
      meanAwakeCarUWhole: meanArr(awCarU),
      meanAwakeBipolarUWhole: meanArr(awBipU),
      meanPropMonoUWhole: meanArr(prMonoU),
      meanPropCarUWhole: meanArr(prCarU),
      meanPropBipolarUWhole: meanArr(prBipU),
      positiveUAwakeMonoCount: awMonoU.filter(x => x > 0).length,
      positiveUAwakeBipolarCount: awBipU.filter(x => x > 0).length,
      positiveUPropBipolarCount: prBipU.filter(x => x > 0).length,
      meanAwakeMonoIAp: meanArr(awMonoIAp),
      meanAwakeBipolarIAp: meanArr(awBipIAp),
      meanPropMonoIAp: meanArr(prMonoIAp),
      meanPropBipolarIAp: meanArr(prBipIAp),
      meanAwakeSurrFourierBInt: meanArr(awSf),
      meanAwakeSurrTimerevBInt: meanArr(awSt),
      meanPropSurrFourierBInt: meanArr(prSf),
      meanPropSurrTimerevBInt: meanArr(prSt),
      wilcoxonAwakeMonoMinusBipBInt: wilcoxonSignedRank(diffVec(awMonoBInt, awBipBInt)),
      wilcoxonPropMonoMinusBipBInt: wilcoxonSignedRank(diffVec(prMonoBInt, prBipBInt)),
      wilcoxonBipAwakeMinusPropBInt: wilcoxonSignedRank(diffVec(awBipBInt, prBipBInt)),
      wilcoxonBipAwakeMinusPropMargin: wilcoxonSignedRank(diffVec(awBipMargin, prBipMargin)),
      wilcoxonMonoAwakeMinusPropMargin: wilcoxonSignedRank(diffVec(awMonoMargin, prMonoMargin)),
      wilcoxonAwakeBipVsFourier: wilcoxonSignedRank(diffVec(awBipBInt, awSf)),
      wilcoxonAwakeBipVsTimerev: wilcoxonSignedRank(diffVec(awBipBInt, awSt)),
      wilcoxonPropBipVsFourier: wilcoxonSignedRank(diffVec(prBipBInt, prSf)),
      wilcoxonPropBipVsTimerev: wilcoxonSignedRank(diffVec(prBipBInt, prSt)),
      shuffles: {
        obsAwakeBipEExt: obsAwBipEExt,
        shufAwakeBipEExtMean: shufBipEExtSum / nShuffles,
        pAwakeBipEExtLe: (leBipEExt + 1) / (nShuffles + 1),
        obsAwakeBipUWhole: obsAwBipU,
        shufAwakeBipUWholeMean: shufBipUSum / nShuffles,
        pAwakeBipUWholeGe: (geBipU + 1) / (nShuffles + 1),
        obsAwakeMonoEExt: obsAwMonoEExt,
        shufAwakeMonoEExtMean: shufMonoEExtSum / nShuffles,
        pAwakeMonoEExtLe: (leMonoEExt + 1) / (nShuffles + 1),
      },
      subjects: ecogSubs,
    },
    part2: {
      eloretaRelResid,
      leadFieldF3F4: lf12[0 * 12 + 6]!,
      leadFieldF3O2: lf12[0 * 12 + 11]!,
      ds5620Source: {
        rawMeanAwakeBInt: meanArr(p2aRawAwBInt),
        rawMeanPropBInt: meanArr(p2aRawPrBInt),
        rawMeanAwakeILr: meanArr(p2aRawAwILr),
        carMeanAwakeBInt: meanArr(p2aCarAwBInt),
        eloretaMeanAwakeBInt: meanArr(p2aSrcAwBInt),
        eloretaMeanPropBInt: meanArr(p2aSrcPrBInt),
        eloretaMeanAwakeEExt: meanArr(p2aSrcAwEExt),
        eloretaMeanPropEExt: meanArr(p2aSrcPrEExt),
        eloretaMeanAwakeMargin: meanArr(p2aSrcAwMargin),
        eloretaMeanPropMargin: meanArr(p2aSrcPrMargin),
        eloretaMeanAwakeILr: meanArr(p2aSrcAwILr),
        eloretaMeanPropILr: meanArr(p2aSrcPrILr),
        wilcoxonEloretaAwakeMinusPropMargin: wilcoxonSignedRank(diffVec(p2aSrcAwMargin, p2aSrcPrMargin)),
        wilcoxonRawMinusEloretaAwakeILr: wilcoxonSignedRank(diffVec(p2aRawAwILr, p2aSrcAwILr)),
      },
      ds5620Pci: {
        subjectCount: pciAwFull.length,
        clean10Count: pciAwClean10.length,
        meanAwakePciFull: meanArr(pciAwFull),
        meanPropPciFull: meanArr(pciPrFull),
        dropCountFull: pciAwFull.filter((a, i) => a > pciPrFull[i]!).length,
        rocAucMannWhitneyFull: rocAucMannWhitney(pciAwFull, pciPrFull),
        meanAwakePci40ms: meanArr(pciAw40),
        meanPropPci40ms: meanArr(pciPr40),
        dropCount40ms: pciAw40.filter((a, i) => a > pciPr40[i]!).length,
        rocAucMannWhitney40ms: rocAucMannWhitney(pciAw40, pciPr40),
        meanAwakePciClean10: meanArr(pciAwClean10),
        meanPropPciClean10: meanArr(pciPrClean10),
        corrDeltaPciVsDeltaEloretaMargin: pearsonR(overlapDeltaPci, overlapDeltaSrcMargin),
        wilcoxonFull: wilcoxonSignedRank(diffVec(pciAwFull, pciPrFull)),
        wilcoxon40ms: wilcoxonSignedRank(diffVec(pciAw40, pciPr40)),
        wilcoxonClean10: wilcoxonSignedRank(diffVec(pciAwClean10, pciPrClean10)),
      },
      ds2721Affective: {
        subjectCount: p2cRawBaseILr.length,
        totalTrials: d2721TotalTrials,
        rawMeanBaseILr: meanArr(p2cRawBaseILr),
        eloretaMeanBaseILr: meanArr(p2cSrcBaseILr),
        eloretaMeanBaseBInt: meanArr(p2cSrcBaseBInt),
        eloretaMeanMusicBInt: meanArr(p2cSrcMusBInt),
        wilcoxonRawMinusEloretaBaseILr: wilcoxonSignedRank(diffVec(p2cRawBaseILr, p2cSrcBaseILr)),
        meanBehRValAro: meanArr(d2721BehR),
        meanBehVif: meanArr(d2721BehVif),
        neuralAxisAbsCos: d2721AxisCos,
        meanFaaBetaVal: meanArr(d2721FaaBVal),
        meanFaaBetaAro: meanArr(d2721FaaBAro),
        meanBgBetaVal: meanArr(d2721BgBVal),
        meanBgBetaAro: meanArr(d2721BgBAro),
        meanAlphaBetaVal: meanArr(d2721AlphaBVal),
        meanAlphaBetaAro: meanArr(d2721AlphaBAro),
        wilcoxonFaaBetaVal: wilcoxonSignedRank(d2721FaaBVal),
        wilcoxonBgBetaVal: wilcoxonSignedRank(d2721BgBVal),
        wilcoxonAlphaBetaAro: wilcoxonSignedRank(d2721AlphaBAro),
      },
      ds3751Dens: {
        subjectCount: p2dRawBInt.length,
        cleanScalpTrials: d3751CleanTrials,
        rawMeanBaseBInt: meanArr(p2dRawBInt),
        carMeanBaseBInt: meanArr(p2dCarBInt),
        eloretaMeanBaseBInt: meanArr(p2dSrcBInt),
        rawMeanBaseILr: meanArr(p2dRawILr),
        carMeanBaseILr: meanArr(p2dCarILr),
        eloretaMeanBaseILr: meanArr(p2dSrcILr),
        minCholeskyDiagCar: d3751MinCholCar,
        wilcoxonRawMinusEloretaBaseILr: wilcoxonSignedRank(diffVec(p2dRawILr, p2dSrcILr)),
        meanBehRValAro: meanArr(d3751BehR),
        meanBehVif: meanArr(d3751BehVif),
        meanFaaBetaVal: meanArr(d3751FaaBVal),
        meanBgBetaVal: meanArr(d3751BgBVal),
        meanEmgBetaVal: meanArr(d3751EmgBVal),
        wilcoxonFaaBetaVal: wilcoxonSignedRank(d3751FaaBVal),
        wilcoxonBgBetaVal: wilcoxonSignedRank(d3751BgBVal),
        wilcoxonEmgBetaVal: wilcoxonSignedRank(d3751EmgBVal),
      },
    },
    part3: {
      pciIntactReference: pciIntactRef,
      pciIntactCv: pciIntactCv,
      kappaSweep,
      snrLambdaGrid,
      clinicalPowerBounds,
    },
    invariants: {
      pdMatricesChecked: pdChecked,
      globalMinCholeskyDiag: minChol,
      ssaMatricesChecked: ssaChecked,
      globalMinSsaCmi: minSsa,
      wienerMatricesChecked: wienerChecked,
      globalMinWienerPetzGap: minWpGap,
      globalMaxWienerFRoot: maxWpF,
      laminarMatricesChecked: laminarChecked,
      totalLaminarCrossings,
      totalNopenCrossings,
      scaleMatricesChecked: scaleChecked,
      globalMaxCorrVsCovScaleErr: maxScaleErr,
    },
  }
}
