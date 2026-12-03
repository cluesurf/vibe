// =================================================================================================
// DETERMINISTIC MULTI-COHORT OPEN-ACCESS HUMAN EEG & TMS-EEG PCI_st EXTRACTOR
// (OpenNeuro ds005620 Real Human TMS-EEG + Full Resting Propofol Cohort & ds002721 Full N=31 Cohort)
// =================================================================================================
//
// Zero external package dependencies (Node built-ins only), strictly deterministic (zero PRNG),
// zero working-directory dependence (resolves paths via import.meta.url).
//
// Downloads raw CC0 / CC-BY-4.0 human EEG files (using bounded HTTP Range slices for 5 kHz
// BrainVision recordings) into gitignored `tmp/eeg-raw/` and deterministically builds three compact,
// SHA-256-provenanced derived JSON datasets under `note/data/eeg/`:
//   1. `note/data/eeg/ds005620-tms-pci.json` (< 150 KB):
//      ALL clean paired human TMS-EEG participants from OpenNeuro ds005620
//      (doi:10.18112/openneuro.ds005620.v1.0.0, Bajwa et al., Univ. of Oslo),
//      Awake TMS (`task-awake_acq-tms`) vs Propofol Sedation TMS (`task-sed_acq-tms_run-1`, or
//      `run-2` for sub-1062 where `run-1` has zero triggers, while sub-1017 has no sed TMS and
//      sub-1068 is flagged bad in participants.tsv). Applies BrainVision 0.1 uV resolution, physical
//      pulse alignment verification against the upstream 3.0 s pre-pulse BIDS export crop,
//      [-5, +15] ms TMS electromagnetic artifact blanking + linear interpolation, [1, 45] Hz
//      symmetric FFT bandpass, scalp CAR, baseline correction, artifact rejection, and exact spatial
//      SVD retaining 99% variance (<= 10 components) at 125 Hz for offline Comolatti et al. (2019)
//      PCI_st (with zero ICA/SSP exponential-decay removal, controlled by delayed-window sensitivity).
//   2. `note/data/eeg/ds005620-propofol-full-cov.json` (< 220 KB):
//      ALL clean non-excluded resting human participants from OpenNeuro ds005620 (N = 19, excluding
//      sub-1037 with excluded=True in participants.tsv and sub-1055 with flatline T7), Awake
//      Eyes-Closed vs Propofol Sedation Rest, exact 20 s slice (t = 20..40 s, 5000 Hz -> 250 Hz),
//      12 symmetric bilateral scalp channels + peripheral channels (VEOG, HEOG, plus EMG where
//      present), unipolar and 62-ch global scalp CAR strict upper-triangular SPD correlation matrices
//      and bandpowers.
//   3. `note/data/eeg/ds002721-affective-full.json` (< 280 KB):
//      ALL 31 human participants (`sub-01`..`sub-31`, ~1,240 music trials) from OpenNeuro ds002721
//      (doi:10.18112/openneuro.ds002721.v1.0.1, Daly et al., Univ. of Reading), baseline resting
//      run1 + all 4 music runs (run2..run5, with duration-matched 120 s run2 music covariance in
//      music_pooled), 12 bilateral scalp channels, Trial-0 833..841 vs 901..909 live trigger
//      bijection check across every run, trial-level log alpha (F3/F4), frontotemporal beta/gamma
//      (F7+T3 / F8+T4), delta (1..4 Hz), theta (4..8 Hz), and 8 ratings.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/extract-multicohort-eeg-pci.ts [--commit]
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(SCRIPT_PATH), '..')
const RAW_ROOT = resolve(REPO_ROOT, 'tmp/eeg-raw')
const OUT_DIR = resolve(REPO_ROOT, 'note/data/eeg')

const S3_BASE = 'https://s3.amazonaws.com/openneuro.org'

// All 20 non-excluded participants in ds005620 participants.tsv (sub-1037 has excluded=True).
const DS005620_CANDIDATES = [
  'sub-1010',
  'sub-1016',
  'sub-1017',
  'sub-1022',
  'sub-1024',
  'sub-1033',
  'sub-1036',
  'sub-1045',
  'sub-1046',
  'sub-1054',
  'sub-1055',
  'sub-1057',
  'sub-1060',
  'sub-1061',
  'sub-1062',
  'sub-1064',
  'sub-1067',
  'sub-1068',
  'sub-1071',
  'sub-1074',
] as const

// Paired TMS-EEG candidates in ds005620 (excluding sub-1017 with no sed TMS, and sub-1068 flagged
// in participants.tsv bad_after_preprocessing=['task-sed_acq-tms_run-1']).
// For sub-1062, task-sed_acq-tms_run-1 contains zero R128 pulses whereas task-sed_acq-tms_run-2
// has 85 clean pulses and bad_after_preprocessing=False.
const DS005620_TMS_SPECS: readonly {
  readonly subjectId: string
  readonly awakeTag: string
  readonly sedTag: string
}[] = [
  { subjectId: 'sub-1016', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1024', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1036', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1045', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1046', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1054', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1055', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1057', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1060', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1061', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1062', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-2' },
  { subjectId: 'sub-1064', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1067', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1071', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
  { subjectId: 'sub-1074', awakeTag: 'task-awake_acq-tms', sedTag: 'task-sed_acq-tms_run-1' },
]

const DS005620_SCALP_LEFT = ['F3', 'F7', 'C3', 'T7', 'P3', 'O1'] as const
const DS005620_SCALP_RIGHT = ['F4', 'F8', 'C4', 'T8', 'P4', 'O2'] as const
const DS005620_PERIPH_ALL = ['VEOG', 'HEOG', 'EMG'] as const
const DS005620_PERIPH_EOG = ['VEOG', 'HEOG'] as const

const DS002721_SUBJECTS: readonly string[] = Array.from(
  { length: 31 },
  (_, i) => `sub-${String(i + 1).padStart(2, '0')}`,
)
const DS002721_SCALP_LEFT = ['F3', 'F7', 'C3', 'T3', 'P3', 'O1'] as const
const DS002721_SCALP_RIGHT = ['F4', 'F8', 'C4', 'T4', 'P4', 'O2'] as const
const DS002721_CHANNELS = [...DS002721_SCALP_LEFT, ...DS002721_SCALP_RIGHT] as const

// =================================================================================================
// Caching HTTP Fetcher, SHA-256 Digest & Numeric Helpers
// =================================================================================================

function sha256Hex(buf: Buffer | Uint8Array | string): string {
  return createHash('sha256').update(buf).digest('hex')
}

function roundTo(val: number, decimals: number): number {
  const f = Math.pow(10, decimals)
  const r = Math.round(val * f) / f
  return Object.is(r, -0) ? 0 : r
}

async function fetchCachedBuffer(
  url: string,
  cachePath: string,
  byteRange?: { readonly start: number; readonly end: number },
): Promise<{ readonly buf: Buffer; readonly sha256: string; readonly bytes: number }> {
  if (existsSync(cachePath)) {
    const expectedLen = byteRange ? byteRange.end - byteRange.start + 1 : -1
    const sz = statSync(cachePath).size
    if (expectedLen < 0 || sz === expectedLen) {
      const buf = readFileSync(cachePath)
      return { buf, sha256: sha256Hex(buf), bytes: buf.length }
    }
  }
  mkdirSync(dirname(cachePath), { recursive: true })
  const headers: Record<string, string> = {}
  if (byteRange) {
    headers['Range'] = `bytes=${byteRange.start}-${byteRange.end}`
  }
  let lastErr: unknown = null
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers })
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} fetching ${url}`)
      }
      const buf = Buffer.from(await res.arrayBuffer())
      if (byteRange) {
        const expectedLen = byteRange.end - byteRange.start + 1
        if (buf.length !== expectedLen) {
          throw new Error(
            `Range length mismatch for ${url}: got ${buf.length}, expected ${expectedLen}`,
          )
        }
      }
      writeFileSync(cachePath, buf)
      return { buf, sha256: sha256Hex(buf), bytes: buf.length }
    } catch (err) {
      lastErr = err
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, attempt * 1000))
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
}

function packStrictUpperTri(mat: readonly (readonly number[])[], decimals = 7): number[] {
  const n = mat.length
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    const row = mat[i]!
    for (let j = i + 1; j < n; j++) {
      out.push(roundTo(row[j]!, decimals))
    }
  }
  return out
}

// =================================================================================================
// Deterministic Zero-Dependency Radix-2 FFT, Symmetric Bandpass, Welch PSD, Cholesky & Jacobi SVD
// =================================================================================================

function nextPow2(n: number): number {
  let p = 1
  while (p < n) p <<= 1
  return p
}

function fftRadix2(re: Float64Array, im: Float64Array, inverse: boolean): void {
  const n = re.length
  if (n <= 1) return

  let j = 0
  for (let i = 1; i < n; i++) {
    let bit = n >> 1
    while ((j & bit) !== 0) {
      j ^= bit
      bit >>= 1
    }
    j ^= bit
    if (i < j) {
      const tr = re[i]!
      re[i] = re[j]!
      re[j] = tr
      const ti = im[i]!
      im[i] = im[j]!
      im[j] = ti
    }
  }

  const sign = inverse ? 1.0 : -1.0
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1
    const ang = (sign * 2.0 * Math.PI) / len
    const wLenRe = Math.cos(ang)
    const wLenIm = Math.sin(ang)
    for (let i = 0; i < n; i += len) {
      let wRe = 1.0
      let wIm = 0.0
      for (let k = 0; k < half; k++) {
        const uIdx = i + k
        const vIdx = uIdx + half
        const uRe = re[uIdx]!
        const uIm = im[uIdx]!
        const vRe = re[vIdx]! * wRe - im[vIdx]! * wIm
        const vIm = re[vIdx]! * wIm + im[vIdx]! * wRe
        re[uIdx] = uRe + vRe
        im[uIdx] = uIm + vIm
        re[vIdx] = uRe - vRe
        im[vIdx] = uIm - vIm
        const nextWRe = wRe * wLenRe - wIm * wLenIm
        wIm = wRe * wLenIm + wIm * wLenRe
        wRe = nextWRe
      }
    }
  }

  if (inverse) {
    const invN = 1.0 / n
    for (let i = 0; i < n; i++) {
      re[i] = re[i]! * invN
      im[i] = im[i]! * invN
    }
  }
}

function bandpassGain(freqHz: number, fLo: number, fHi: number, edgeHz: number): number {
  if (freqHz <= fLo - edgeHz || freqHz >= fHi + edgeHz) return 0.0
  if (freqHz >= fLo && freqHz <= fHi) return 1.0
  if (freqHz < fLo) {
    const t = (freqHz - (fLo - edgeHz)) / edgeHz
    return 0.5 * (1.0 - Math.cos(Math.PI * t))
  }
  const t = (fHi + edgeHz - freqHz) / edgeHz
  return 0.5 * (1.0 - Math.cos(Math.PI * t))
}

/** Deterministic bidirectional real-gain FFT bandpass filter with symmetric mirror padding. */
function symmetricFftBandpass(
  signal: Float64Array,
  srHz: number,
  fLo: number,
  fHi: number,
  edgeHz = 0.5,
  padSec = 2.0,
): Float64Array {
  const n = signal.length
  let mean = 0
  for (let i = 0; i < n; i++) mean += signal[i]!
  mean /= n

  const pad = Math.min(n - 1, Math.round(srHz * padSec))
  const nPadded = n + 2 * pad
  const nFft = nextPow2(nPadded)
  const re = new Float64Array(nFft)
  const im = new Float64Array(nFft)
  for (let k = 0; k < pad; k++) {
    re[k] = signal[pad - k]! - mean
  }
  for (let i = 0; i < n; i++) {
    re[pad + i] = signal[i]! - mean
  }
  for (let k = 0; k < pad; k++) {
    re[pad + n + k] = signal[n - 2 - k]! - mean
  }
  fftRadix2(re, im, false)

  const df = srHz / nFft
  const half = nFft >> 1
  for (let k = 0; k <= half; k++) {
    const freq = k * df
    const g = bandpassGain(freq, fLo, fHi, edgeHz)
    re[k] = re[k]! * g
    im[k] = im[k]! * g
    if (k > 0 && k < half) {
      const m = nFft - k
      re[m] = re[m]! * g
      im[m] = im[m]! * g
    }
  }

  fftRadix2(re, im, true)
  const out = new Float64Array(n)
  let outMean = 0
  for (let i = 0; i < n; i++) {
    out[i] = re[pad + i]!
    outMean += out[i]!
  }
  outMean /= n
  for (let i = 0; i < n; i++) {
    out[i] = out[i]! - outMean
  }
  return out
}

function welchBandPowers(
  signal: Float64Array,
  srHz: number,
  segLen: number,
): {
  readonly delta: number
  readonly theta: number
  readonly alpha: number
  readonly beta: number
  readonly gamma: number
  readonly betaGamma: number
  readonly broadband: number
} {
  const n = signal.length
  const step = segLen >> 1
  const win = new Float64Array(segLen)
  let winEnergy = 0
  for (let i = 0; i < segLen; i++) {
    const w = 0.5 * (1.0 - Math.cos((2.0 * Math.PI * i) / (segLen - 1)))
    win[i] = w
    winEnergy += w * w
  }

  const half = segLen >> 1
  const psd = new Float64Array(half + 1)
  const re = new Float64Array(segLen)
  const im = new Float64Array(segLen)
  let segCount = 0

  for (let start = 0; start + segLen <= n; start += step) {
    let segMean = 0
    for (let i = 0; i < segLen; i++) segMean += signal[start + i]!
    segMean /= segLen
    for (let i = 0; i < segLen; i++) {
      re[i] = (signal[start + i]! - segMean) * win[i]!
      im[i] = 0
    }
    fftRadix2(re, im, false)
    for (let k = 0; k <= half; k++) {
      const p = re[k]! * re[k]! + im[k]! * im[k]!
      const scale = k === 0 || k === half ? 1.0 : 2.0
      psd[k] = psd[k]! + (scale * p) / (srHz * winEnergy)
    }
    segCount++
  }

  if (segCount === 0) {
    throw new Error(`Signal length ${n} shorter than Welch segment length ${segLen}`)
  }

  const df = srHz / segLen
  let delta = 0
  let theta = 0
  let alpha = 0
  let beta = 0
  let gamma = 0
  let betaGamma = 0
  let broadband = 0

  for (let k = 0; k <= half; k++) {
    const f = k * df
    const binPower = (psd[k]! / segCount) * df
    if (f >= 1.0 && f <= 4.0) delta += binPower
    if (f > 4.0 && f < 8.0) theta += binPower
    if (f >= 8.0 && f <= 13.0) alpha += binPower
    if (f > 13.0 && f <= 30.0) beta += binPower
    if (f > 30.0 && f <= 45.0) gamma += binPower
    if (f >= 14.0 && f <= 45.0) betaGamma += binPower
    if (f >= 1.0 && f <= 45.0) broadband += binPower
  }

  return { delta, theta, alpha, beta, gamma, betaGamma, broadband }
}

function isSpdCholesky(
  mat: readonly (readonly number[])[],
): { readonly ok: boolean; readonly minDiag: number } {
  const n = mat.length
  const L: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  let minDiag = Infinity
  for (let i = 0; i < n; i++) {
    const rowI = mat[i]!
    const lI = L[i]!
    for (let j = 0; j <= i; j++) {
      const lJ = L[j]!
      let sum = rowI[j]!
      for (let k = 0; k < j; k++) {
        sum -= lI[k]! * lJ[k]!
      }
      if (i === j) {
        if (!(sum > 0 && Number.isFinite(sum))) {
          return { ok: false, minDiag: sum }
        }
        const d = Math.sqrt(sum)
        lI[j] = d
        if (d < minDiag) minDiag = d
      } else {
        lI[j] = sum / lJ[j]!
      }
    }
  }
  return { ok: true, minDiag }
}

function computeCovAndCorr(
  signals: readonly Float64Array[],
  corrDecimals = 7,
): {
  readonly corr: number[][]
  readonly varUv2: number[]
  readonly ridgeApplied: number
  readonly minCholeskyDiag: number
} {
  const m = signals.length
  const n = signals[0]?.length ?? 0
  if (m === 0 || n < 2) {
    throw new Error(`Invalid matrix shape: channels=${m}, samples=${n}`)
  }
  const means = new Float64Array(m)
  for (let c = 0; c < m; c++) {
    const s = signals[c]!
    let acc = 0
    for (let t = 0; t < n; t++) acc += s[t]!
    means[c] = acc / n
  }
  const cov: number[][] = Array.from({ length: m }, () => new Array<number>(m).fill(0))
  const invDenom = 1.0 / (n - 1)
  for (let i = 0; i < m; i++) {
    const si = signals[i]!
    const mi = means[i]!
    for (let j = i; j < m; j++) {
      const sj = signals[j]!
      const mj = means[j]!
      let acc = 0
      for (let t = 0; t < n; t++) {
        acc += (si[t]! - mi) * (sj[t]! - mj)
      }
      const v = acc * invDenom
      cov[i]![j] = v
      cov[j]![i] = v
    }
  }
  const varUv2: number[] = new Array<number>(m)
  for (let i = 0; i < m; i++) {
    const v = cov[i]![i]!
    if (!(v > 1e-12 && Number.isFinite(v))) {
      throw new Error(`Zero or non-finite variance on channel ${i}: ${v}`)
    }
    varUv2[i] = v
  }
  const corr: number[][] = Array.from({ length: m }, () => new Array<number>(m).fill(0))
  for (let i = 0; i < m; i++) {
    corr[i]![i] = 1.0
    for (let j = i + 1; j < m; j++) {
      const r = cov[i]![j]! / Math.sqrt(varUv2[i]! * varUv2[j]!)
      const rounded = roundTo(r, corrDecimals)
      corr[i]![j] = rounded
      corr[j]![i] = rounded
    }
  }
  let ridgeApplied = 0
  let chk = isSpdCholesky(corr)
  if (!chk.ok) {
    ridgeApplied = 1e-6
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) {
        if (i !== j) {
          corr[i]![j] = roundTo(corr[i]![j]! / (1.0 + ridgeApplied), corrDecimals)
        }
      }
    }
    chk = isSpdCholesky(corr)
    if (!chk.ok) {
      throw new Error(`Correlation matrix failed Cholesky even after ridge: minDiag=${chk.minDiag}`)
    }
  }
  return {
    corr,
    varUv2: varUv2.map((v) => roundTo(v, 5)),
    ridgeApplied,
    minCholeskyDiag: roundTo(chk.minDiag, 7),
  }
}

/** Deterministic symmetric Jacobi eigensolver returning descending eigenvalues and unit vectors. */
function jacobiSymmetricEigen(A: readonly Float64Array[]): {
  readonly vals: number[]
  readonly vecs: Float64Array[]
} {
  const n = A.length
  const M: Float64Array[] = A.map((r) => Float64Array.from(r))
  const V: Float64Array[] = Array.from({ length: n }, (_, i) => {
    const r = new Float64Array(n)
    r[i] = 1.0
    return r
  })
  for (let sweep = 0; sweep < 100; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      const mp = M[p]!
      for (let q = p + 1; q < n; q++) {
        const apq = mp[q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-14) continue
        const app = mp[p]!
        const aqq = M[q]![q]!
        const tau = (aqq - app) / (2.0 * apq)
        const t =
          tau >= 0
            ? 1.0 / (tau + Math.sqrt(1.0 + tau * tau))
            : -1.0 / (-tau + Math.sqrt(1.0 + tau * tau))
        const c = 1.0 / Math.sqrt(1.0 + t * t)
        const s = t * c
        mp[p] = app - t * apq
        M[q]![q] = aqq + t * apq
        mp[q] = 0
        M[q]![p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const mr = M[r]!
          const arp = mr[p]!
          const arq = mr[q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          mr[p] = nrp
          mp[r] = nrp
          mr[q] = nrq
          M[q]![r] = nrq
        }
        for (let r = 0; r < n; r++) {
          const vr = V[r]!
          const vrp = vr[p]!
          const vrq = vr[q]!
          vr[p] = c * vrp - s * vrq
          vr[q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-12) break
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => M[b]![b]! - M[a]![a]!)
  const vals = order.map((i) => Math.max(0, M[i]![i]!))
  const vecs = order.map((col) => {
    const u = new Float64Array(n)
    for (let r = 0; r < n; r++) u[r] = V[r]![col]!
    return u
  })
  return { vals, vecs }
}

// =================================================================================================
// BrainVision .vhdr Parser (OpenNeuro ds005620)
// =================================================================================================

interface VhdrMeta {
  readonly numberOfChannels: number
  readonly samplingRateHz: number
  readonly binaryFormat: string
  readonly dataOrientation: string
  readonly channels: readonly { readonly name: string; readonly resolution: number }[]
}

function parseVhdr(text: string): VhdrMeta {
  let numberOfChannels = 0
  let samplingIntervalUs = 0
  let binaryFormat = ''
  let dataOrientation = ''
  const channels: { readonly name: string; readonly resolution: number }[] = []

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith(';') || line.startsWith('[')) continue
    if (line.startsWith('NumberOfChannels=')) {
      numberOfChannels = Number(line.slice('NumberOfChannels='.length))
    } else if (line.startsWith('SamplingInterval=')) {
      samplingIntervalUs = Number(line.slice('SamplingInterval='.length))
    } else if (line.startsWith('BinaryFormat=')) {
      binaryFormat = line.slice('BinaryFormat='.length).trim()
    } else if (line.startsWith('DataOrientation=')) {
      dataOrientation = line.slice('DataOrientation='.length).trim()
    } else {
      const m = /^Ch\d+=([^,]+),[^,]*,([^,]*)/.exec(line)
      if (m) {
        const name = (m[1] ?? '').trim()
        const resRaw = (m[2] ?? '').trim()
        const resolution = resRaw.length > 0 ? Number(resRaw) : 1.0
        channels.push({
          name,
          resolution: Number.isFinite(resolution) && resolution > 0 ? resolution : 1.0,
        })
      }
    }
  }

  if (numberOfChannels <= 0 || samplingIntervalUs <= 0 || channels.length !== numberOfChannels) {
    throw new Error(
      `Malformed BrainVision .vhdr: nCh=${numberOfChannels}, parsed=${channels.length}, intervalUs=${samplingIntervalUs}`,
    )
  }
  if (binaryFormat !== 'IEEE_FLOAT_32' || dataOrientation !== 'MULTIPLEXED') {
    throw new Error(`Unsupported BrainVision format: ${binaryFormat} / ${dataOrientation}`)
  }

  return {
    numberOfChannels,
    samplingRateHz: 1_000_000 / samplingIntervalUs,
    binaryFormat,
    dataOrientation,
    channels,
  }
}

// =================================================================================================
// Part 1A: OpenNeuro ds005620 REAL HUMAN TMS-EEG TEP & Principal-Component PCI_st Dataset
// =================================================================================================

interface TmsComponentRecord {
  readonly rank: number
  readonly var_fraction: number
  readonly snr_rms: number
  readonly snr_power: number
  readonly base_rms_uv: number
  readonly resp_rms_uv: number
  readonly base_uv: readonly number[]
  readonly resp_uv: readonly number[]
}

interface Ds005620TmsConditionExtracted {
  readonly bids_tag: string
  readonly byte_range: string
  readonly vhdr_sha256: string
  readonly events_sha256: string
  readonly eeg_slice_sha256: string
  readonly raw_bytes: number
  readonly channel_resolution_uv: number
  readonly good_scalp_channels: number
  readonly excluded_scalp_channels: readonly string[]
  readonly events_first_sample: number
  readonly verified_crop_shift_samples: number
  readonly max_pulse_align_err_samples: number
  readonly n_trials_raw: number
  readonly n_trials_kept: number
  readonly gmfp_base_uv: number
  readonly gmfp_resp_uv: number
  readonly gmfp_ratio: number
  readonly total_resp_variance_uv2: number
  readonly retained_var_fraction: number
  readonly components: readonly TmsComponentRecord[]
}

function parseTmsPulseSamples(eventsTsv: string): number[] {
  const pulses: number[] = []
  const lines = eventsTsv.trim().split(/\r?\n/)
  for (let i = 1; i < lines.length; i++) {
    const parts = (lines[i] ?? '').split('\t')
    if (parts.length < 5) continue
    if ((parts[2] ?? '').includes('R128')) {
      const sample = Math.round(Number(parts[4]))
      if (Number.isFinite(sample) && sample > 0) {
        pulses.push(sample)
      }
    }
  }
  return pulses
}

async function extractDs005620TmsCondition(
  sub: string,
  bidsTag: string,
): Promise<
  | { readonly ok: true; readonly data: Ds005620TmsConditionExtracted }
  | { readonly ok: false; readonly reason: string }
> {
  const vhdrKey = `ds005620/${sub}/eeg/${sub}_${bidsTag}_eeg.vhdr`
  const evKey = `ds005620/${sub}/eeg/${sub}_${bidsTag}_events.tsv`
  const eegKey = `ds005620/${sub}/eeg/${sub}_${bidsTag}_eeg.eeg`

  const vhdrRes = await fetchCachedBuffer(`${S3_BASE}/${vhdrKey}`, resolve(RAW_ROOT, vhdrKey))
  const evRes = await fetchCachedBuffer(`${S3_BASE}/${evKey}`, resolve(RAW_ROOT, evKey))
  const meta = parseVhdr(vhdrRes.buf.toString('utf8'))
  const rawPulses = parseTmsPulseSamples(evRes.buf.toString('utf8'))
  if (rawPulses.length < 25) {
    return { ok: false, reason: `too few TMS pulses (${rawPulses.length}) in ${bidsTag}` }
  }

  // Upstream OpenNeuro ds005620 cropped every TMS .eeg file at 3.000 s (15,000 samples) before
  // rawPulses[0], while events.tsv retained the un-cropped sample index. Select first K = 50
  // pulses with ISI >= 1.0 s (5,000 samples) starting at rawPulses[0].
  const ev0 = rawPulses[0]!
  const cropShift = ev0 - 15_000
  const selectedExpected: number[] = []
  for (const s of rawPulses) {
    const shifted = s - cropShift
    if (shifted < 3_000) continue
    if (selectedExpected.length > 0 && shifted - selectedExpected[selectedExpected.length - 1]! < 5_000) {
      continue
    }
    selectedExpected.push(shifted)
    if (selectedExpected.length === 50) break
  }
  if (selectedExpected.length < 30) {
    return { ok: false, reason: `too few valid-ISI TMS pulses (${selectedExpected.length}) in ${bidsTag}` }
  }

  const prePad = 3_000
  const postPad = 3_000
  const sliceStartSample = selectedExpected[0]! - prePad
  const sliceEndSample = selectedExpected[selectedExpected.length - 1]! + postPad
  const frameBytes = meta.numberOfChannels * 4
  const byteStart = sliceStartSample * frameBytes
  const byteEnd = sliceEndSample * frameBytes - 1
  const rangeStr = `bytes=${byteStart}-${byteEnd}`

  const eegRes = await fetchCachedBuffer(
    `${S3_BASE}/${eegKey}`,
    resolve(RAW_ROOT, `ds005620-tms/${sub}_${bidsTag}.${byteStart}-${byteEnd}.bin`),
    { start: byteStart, end: byteEnd },
  )
  const dv = new DataView(eegRes.buf.buffer, eegRes.buf.byteOffset, eegRes.buf.byteLength)
  const nSliceSamples = eegRes.bytes / frameBytes

  // Identify scalp channels (exclude VEOG/HEOG/EMG) and screen out permanently flat or permanently
  // railed channels (|v| > 16,000 uV outside TMS pulses or zero variance over baseline windows).
  const periphSet = new Set<string>(DS005620_PERIPH_ALL)
  const goodScalpIndices: number[] = []
  const goodScalpRes: number[] = []
  const excludedScalpNames: string[] = []
  const strideCheck = Math.max(1, Math.floor(nSliceSamples / 2000))
  for (let c = 0; c < meta.numberOfChannels; c++) {
    const ch = meta.channels[c]!
    if (periphSet.has(ch.name)) continue
    let firstVal = 0
    let flat = true
    let railedSamples = 0
    let checkedSamples = 0
    for (let t = 0; t < nSliceSamples; t += strideCheck) {
      const v = dv.getFloat32(t * frameBytes + c * 4, true) * ch.resolution
      if (checkedSamples === 0) firstVal = v
      else if (Math.abs(v - firstVal) > 1e-3) flat = false
      if (!Number.isFinite(v) || Math.abs(v) > 16_000) railedSamples++
      checkedSamples++
    }
    if (flat || railedSamples > Math.max(25, Math.floor(checkedSamples * 0.05))) {
      excludedScalpNames.push(ch.name)
    } else {
      goodScalpIndices.push(c)
      goodScalpRes.push(ch.resolution)
    }
  }
  const nScalp = goodScalpIndices.length
  if (nScalp < 45) {
    return { ok: false, reason: `too few clean scalp channels (${nScalp}) in ${bidsTag}` }
  }

  // Verify exact physical electromagnetic TMS discharge onset within +-25 samples (5 ms) around
  // every expected pulse sample (first sample with |dv/dt| > 400 uV/sample, fallback to max jump).
  const alignedRelPulses: number[] = []
  let maxAlignErr = 0
  for (const expAbs of selectedExpected) {
    const expRel = expAbs - sliceStartSample
    const winLo = Math.max(1, expRel - 25)
    const winHi = Math.min(nSliceSamples - 1, expRel + 25)
    let onsetT = -1
    let bestT = expRel
    let bestJump = 0
    for (let t = winLo; t <= winHi; t++) {
      let mx = 0
      for (let sc = 0; sc < nScalp; sc++) {
        const c = goodScalpIndices[sc]!
        const resUv = goodScalpRes[sc]!
        const d =
          Math.abs(
            dv.getFloat32(t * frameBytes + c * 4, true) -
              dv.getFloat32((t - 1) * frameBytes + c * 4, true),
          ) * resUv
        if (d > mx) mx = d
      }
      if (mx > bestJump) {
        bestJump = mx
        bestT = t
      }
      if (onsetT < 0 && mx > 400) {
        onsetT = t
      }
    }
    if (bestJump < 200) {
      return {
        ok: false,
        reason: `physical TMS pulse jump missing near sample ${expAbs} in ${bidsTag} (maxJump=${bestJump.toFixed(1)} uV)`,
      }
    }
    const lockedT = onsetT >= 0 ? onsetT : bestT
    const err = Math.abs(lockedT - expRel)
    if (err > maxAlignErr) maxAlignErr = err
    alignedRelPulses.push(lockedT)
  }

  // Extract [-400 ms, +400 ms] @ 5000 Hz (4000 samples), blank & linearly interpolate [-5 ms, +15 ms]
  // (indices 1975..2075), boxcar-decimate 10x -> 500 Hz (400 samples), symmetric FFT bandpass [1, 45] Hz,
  // per-channel baseline subtract [-400, -50] ms (indices 0..175), reject gross saturation (> 500 uV
  // outside [-6, +16] ms), apply clean-channel scalp CAR, and average across clean trials.
  const epPre = 2_000
  const epLen = 4_000
  const dec500Len = 400
  const tep500: Float64Array[] = Array.from({ length: nScalp }, () => new Float64Array(dec500Len))
  let kept = 0

  for (const relPulse of alignedRelPulses) {
    const rel0 = relPulse - epPre
    if (rel0 < 0 || rel0 + epLen > nSliceSamples) continue
    const trial500: Float64Array[] = new Array<Float64Array>(nScalp)
    let saturated = false
    for (let sc = 0; sc < nScalp; sc++) {
      const c = goodScalpIndices[sc]!
      const resUv = goodScalpRes[sc]!
      const raw5k = new Float64Array(epLen)
      for (let t = 0; t < epLen; t++) {
        raw5k[t] = dv.getFloat32((rel0 + t) * frameBytes + c * 4, true) * resUv
      }
      // Blank and linearly interpolate TMS electromagnetic artifact [-5 ms, +15 ms]
      const i0 = 1975
      const i1 = 2075
      const v0 = raw5k[i0]!
      const v1 = raw5k[i1]!
      const span = i1 - i0
      for (let t = i0 + 1; t < i1; t++) {
        raw5k[t] = v0 + ((v1 - v0) * (t - i0)) / span
      }
      // 10x boxcar decimation: 5000 Hz -> 500 Hz
      const sig500 = new Float64Array(dec500Len)
      for (let d = 0; d < dec500Len; d++) {
        let acc = 0
        const base = d * 10
        for (let k = 0; k < 10; k++) acc += raw5k[base + k]!
        sig500[d] = acc * 0.1
      }
      const bp = symmetricFftBandpass(sig500, 500, 1.0, 45.0, 0.5, 0.75)
      // Baseline subtract [-400, -50] ms = indices [0, 175)
      let bMean = 0
      for (let t = 0; t < 175; t++) bMean += bp[t]!
      bMean /= 175
      for (let t = 0; t < dec500Len; t++) {
        bp[t] = bp[t]! - bMean
      }
      trial500[sc] = bp
    }

    // Apply clean-channel scalp CAR first (eliminating reference-electrode common-mode drift),
    // then reject grossly saturated trials (|uV| > 500 uV outside [-6, +16] ms).
    for (let t = 0; t < dec500Len; t++) {
      let car = 0
      for (let sc = 0; sc < nScalp; sc++) car += trial500[sc]![t]!
      car /= nScalp
      for (let sc = 0; sc < nScalp; sc++) {
        const val = trial500[sc]![t]! - car
        trial500[sc]![t] = val
        if ((t < 197 || t > 208) && Math.abs(val) > 500) {
          saturated = true
        }
      }
    }
    if (saturated) continue

    for (let t = 0; t < dec500Len; t++) {
      for (let sc = 0; sc < nScalp; sc++) {
        tep500[sc]![t] = tep500[sc]![t]! + trial500[sc]![t]!
      }
    }
    kept++
  }

  if (kept < 20) {
    return {
      ok: false,
      reason: `too few clean non-saturated TMS trials (${kept}/${alignedRelPulses.length}) in ${bidsTag} (>500 uV electrode artifact)`,
    }
  }

  // Normalize TEP and re-baseline [-400, -50] ms, then 4x boxcar-decimate 500 Hz -> 125 Hz (100 samples,
  // 8 ms/sample, Nyquist 62.5 Hz > 45 Hz bandpass).
  // Baseline window: [-400, -48] ms -> indices [0, 44) (44 samples).
  // Response window: [+16, +304] ms -> indices [52, 88) (36 samples).
  const tep125: Float64Array[] = Array.from({ length: nScalp }, () => new Float64Array(100))
  for (let sc = 0; sc < nScalp; sc++) {
    const row = tep500[sc]!
    for (let t = 0; t < dec500Len; t++) row[t] = row[t]! / kept
    let bm = 0
    for (let t = 0; t < 175; t++) bm += row[t]!
    bm /= 175
    for (let t = 0; t < dec500Len; t++) row[t] = row[t]! - bm
    const out = tep125[sc]!
    for (let d = 0; d < 100; d++) {
      const b = d * 4
      out[d] = 0.25 * (row[b]! + row[b + 1]! + row[b + 2]! + row[b + 3]!)
    }
  }

  const baseStart = 0
  const baseLen = 44
  const respStart = 52
  const respLen = 36

  const computeGmfp = (tStart: number, tLen: number): number => {
    let sum = 0
    for (let t = tStart; t < tStart + tLen; t++) {
      let sq = 0
      for (let sc = 0; sc < nScalp; sc++) {
        const v = tep125[sc]![t]!
        sq += v * v
      }
      sum += Math.sqrt(sq / nScalp)
    }
    return sum / tLen
  }
  const gmfpBase = computeGmfp(baseStart, baseLen)
  const gmfpResp = computeGmfp(respStart, respLen)

  // Spatial Gram matrix G = X_resp X_resp^T (nScalp x nScalp) on [+16, +304] ms
  const gram: Float64Array[] = Array.from({ length: nScalp }, () => new Float64Array(nScalp))
  for (let i = 0; i < nScalp; i++) {
    const ti = tep125[i]!
    for (let j = i; j < nScalp; j++) {
      const tj = tep125[j]!
      let acc = 0
      for (let t = 0; t < respLen; t++) {
        acc += ti[respStart + t]! * tj[respStart + t]!
      }
      gram[i]![j] = acc
      gram[j]![i] = acc
    }
  }
  const { vals, vecs } = jacobiSymmetricEigen(gram)
  const totalVar = vals.reduce((a, b) => a + b, 0)
  if (!(totalVar > 0 && Number.isFinite(totalVar))) {
    return { ok: false, reason: `zero response variance in ${bidsTag}` }
  }

  const components: TmsComponentRecord[] = []
  let cumVar = 0
  const maxComponents = 10
  for (let k = 0; k < Math.min(maxComponents, nScalp); k++) {
    const lam = vals[k]!
    cumVar += lam
    const u = vecs[k]!
    const baseProj = new Float64Array(baseLen)
    const respProj = new Float64Array(respLen)
    for (let t = 0; t < baseLen; t++) {
      let v = 0
      for (let sc = 0; sc < nScalp; sc++) v += u[sc]! * tep125[sc]![baseStart + t]!
      baseProj[t] = v
    }
    let peakVal = 0
    for (let t = 0; t < respLen; t++) {
      let v = 0
      for (let sc = 0; sc < nScalp; sc++) v += u[sc]! * tep125[sc]![respStart + t]!
      respProj[t] = v
      if (Math.abs(v) > Math.abs(peakVal)) peakVal = v
    }
    // Canonical deterministic eigenvector sign orientation (positive response peak)
    if (peakVal < 0) {
      for (let t = 0; t < baseLen; t++) baseProj[t] = -baseProj[t]!
      for (let t = 0; t < respLen; t++) respProj[t] = -respProj[t]!
    }
    let bSq = 0
    let rSq = 0
    for (let t = 0; t < baseLen; t++) bSq += baseProj[t]! * baseProj[t]!
    for (let t = 0; t < respLen; t++) rSq += respProj[t]! * respProj[t]!
    const baseRms = Math.sqrt(bSq / baseLen)
    const respRms = Math.sqrt(rSq / respLen)
    const snrRms = respRms / Math.max(baseRms, 1e-12)
    components.push({
      rank: k + 1,
      var_fraction: roundTo(lam / totalVar, 5),
      snr_rms: roundTo(snrRms, 4),
      snr_power: roundTo(snrRms * snrRms, 4),
      base_rms_uv: roundTo(baseRms, 4),
      resp_rms_uv: roundTo(respRms, 4),
      base_uv: Array.from(baseProj, (v) => roundTo(v, 2)),
      resp_uv: Array.from(respProj, (v) => roundTo(v, 2)),
    })
    if (cumVar / totalVar >= 0.99) break
  }

  return {
    ok: true,
    data: {
      bids_tag: bidsTag,
      byte_range: rangeStr,
      vhdr_sha256: vhdrRes.sha256,
      events_sha256: evRes.sha256,
      eeg_slice_sha256: eegRes.sha256,
      raw_bytes: eegRes.bytes,
      channel_resolution_uv: meta.channels[0]!.resolution,
      good_scalp_channels: nScalp,
      excluded_scalp_channels: excludedScalpNames,
      events_first_sample: ev0,
      verified_crop_shift_samples: cropShift,
      max_pulse_align_err_samples: maxAlignErr,
      n_trials_raw: alignedRelPulses.length,
      n_trials_kept: kept,
      gmfp_base_uv: roundTo(gmfpBase, 4),
      gmfp_resp_uv: roundTo(gmfpResp, 4),
      gmfp_ratio: roundTo(gmfpResp / Math.max(gmfpBase, 1e-12), 4),
      total_resp_variance_uv2: roundTo(totalVar / respLen, 4),
      retained_var_fraction: roundTo(cumVar / totalVar, 5),
      components,
    },
  }
}

async function buildDs005620TmsDataset(
  commit: boolean,
  descSha: string,
  partSha: string,
): Promise<void> {
  console.log(`[ds005620-tms] Extracting paired real human TMS-EEG subjects from ${DS005620_TMS_SPECS.length} candidates...`)
  const exclusions: { readonly subject_id: string; readonly reason: string }[] = [
    { subject_id: 'sub-1010', reason: 'TMS=False in participants.tsv' },
    { subject_id: 'sub-1017', reason: 'no propofol sedation TMS recording present on S3' },
    { subject_id: 'sub-1022', reason: 'TMS=False in participants.tsv' },
    { subject_id: 'sub-1033', reason: 'TMS=False in participants.tsv' },
    { subject_id: 'sub-1037', reason: 'excluded=True and TMS=False in participants.tsv' },
    { subject_id: 'sub-1068', reason: 'task-sed_acq-tms_run-1 listed in participants.tsv bad_after_preprocessing' },
  ]
  const subjectsOut: {
    readonly subject_id: string
    readonly awake_tms: Ds005620TmsConditionExtracted
    readonly propofol_tms: Ds005620TmsConditionExtracted
  }[] = []

  // Process in deterministic batches of 3 to bound memory and network concurrency cleanly
  for (let i = 0; i < DS005620_TMS_SPECS.length; i += 3) {
    const batch = DS005620_TMS_SPECS.slice(i, i + 3)
    const results = await Promise.all(
      batch.map(async (spec) => {
        const aw = await extractDs005620TmsCondition(spec.subjectId, spec.awakeTag)
        if (!aw.ok) return { subjectId: spec.subjectId, ok: false as const, reason: aw.reason }
        const sd = await extractDs005620TmsCondition(spec.subjectId, spec.sedTag)
        if (!sd.ok) return { subjectId: spec.subjectId, ok: false as const, reason: sd.reason }
        return { subjectId: spec.subjectId, ok: true as const, awake_tms: aw.data, propofol_tms: sd.data }
      }),
    )
    for (const r of results) {
      if (!r.ok) {
        console.log(`  [ds005620-tms] EXCLUDED ${r.subjectId}: ${r.reason}`)
        exclusions.push({ subject_id: r.subjectId, reason: r.reason })
      } else {
        console.log(
          `  [ds005620-tms] ${r.subjectId}: awake kept=${r.awake_tms.n_trials_kept}/${r.awake_tms.n_trials_raw} GMFP=${r.awake_tms.gmfp_base_uv.toFixed(2)}->${r.awake_tms.gmfp_resp_uv.toFixed(2)} (${r.awake_tms.gmfp_ratio.toFixed(2)}x, ${r.awake_tms.components.length}c, err=${r.awake_tms.max_pulse_align_err_samples}s) | sed kept=${r.propofol_tms.n_trials_kept}/${r.propofol_tms.n_trials_raw} GMFP=${r.propofol_tms.gmfp_base_uv.toFixed(2)}->${r.propofol_tms.gmfp_resp_uv.toFixed(2)} (${r.propofol_tms.gmfp_ratio.toFixed(2)}x, ${r.propofol_tms.components.length}c, err=${r.propofol_tms.max_pulse_align_err_samples}s)`,
        )
        subjectsOut.push({
          subject_id: r.subjectId,
          awake_tms: r.awake_tms,
          propofol_tms: r.propofol_tms,
        })
      }
    }
  }

  const payload = {
    schema: 'vibe-open-human-tms-eeg-pci-v1',
    dataset_id: 'ds005620',
    doi: 'doi:10.18112/openneuro.ds005620.v1.0.0',
    license: 'CC0',
    citation:
      'Bajwa, I. J., Nilsen, A. S., Skukies, R., Aamodt, A., Ernst, G., Storm, J. F., & Juel, B. E. (Univ. of Oslo), OpenNeuro ds005620 v1.0.0',
    s3_base_url: `${S3_BASE}/ds005620/`,
    dataset_description_sha256: descSha,
    participants_tsv_sha256: partSha,
    selection_protocol:
      'All clean paired TMS-EEG participants from OpenNeuro ds005620 with both awake TMS and propofol-sedation TMS recordings passing >= 20 clean non-saturated trials (sub-1010/1022/1033/1037 had TMS=False, sub-1017 had awake TMS only, sub-1068 was flagged bad in participants.tsv, sub-1062 used task-sed_acq-tms_run-2 because run-1 had zero R128 triggers, and any recording failing electrode-saturation QA is explicitly listed in exclusions).',
    exclusions,
    preprocessing: {
      raw_sr_hz: 5000,
      epoched_sr_hz: 500,
      stored_sr_hz: 125,
      physical_units: 'brainvision_vhdr_resolution_0.1uV_applied_to_all_samples',
      crop_alignment_note:
        'Upstream ds005620 BIDS TMS .eeg exports begin 3.000 s (15,000 samples) before the first R128 pulse while events.tsv retains pre-crop sample indices, so every pulse is aligned to ev[k] - (ev[0] - 15000) and verified against the physical |dv/dt| > 200 uV/sample TMS discharge spike.',
      decay_artifact_note:
        'Preprocessing applies [-5, +15] ms linear blanking and 500 uV post-CAR peak rejection with zero ICA or SSP exponential-decay removal. Residual early +16 ms pulse-decay tails remain on sub-1067 (418 uV) and sub-1071 (270 uV) and are explicitly controlled via [+32, +304] ms, [+40, +304] ms, and clean N=10 sensitivity readouts.',
      artifact_blanking_ms: [-5, 15],
      bandpass_hz: [1, 45],
      baseline_window_ms: [-400, -48],
      response_window_ms: [16, 304],
      baseline_samples: 44,
      response_samples: 36,
      car_reference: 'clean_scalp_channel_common_average_reference_excluding_VEOG_HEOG_and_railed_channels',
      trial_rejection_uv: 500,
      svd_variance_target: 0.99,
      svd_max_components: 10,
      pci_st_reference: 'Comolatti et al. (2019), Brain Stimulation 12(4):971-980 (k_st=1.2, min_snr=1.1, 100-step threshold grid)',
    },
    subject_count: subjectsOut.length,
    subjects: subjectsOut,
  }

  mkdirSync(OUT_DIR, { recursive: true })
  const outPath = resolve(OUT_DIR, 'ds005620-tms-pci.json')
  const text = formatCompactJson(payload)
  const kb = Buffer.byteLength(text, 'utf8') / 1024
  if (kb >= 150) {
    throw new Error(`ds005620-tms-pci.json exceeded 150 KB cap: ${kb.toFixed(1)} KB`)
  }
  if (commit) {
    writeFileSync(outPath, text, 'utf8')
    console.log(`[ds005620-tms] Wrote ${outPath} (${kb.toFixed(1)} KB)`)
  } else {
    console.log(`[ds005620-tms] Dry-run complete (${kb.toFixed(1)} KB, pass --commit to write)`)
  }
}

// =================================================================================================
// Part 1B: OpenNeuro ds005620 FULL Resting Propofol vs Awake Cohort (All Clean Participants)
// =================================================================================================

interface Ds005620FullCondExtracted {
  readonly byte_range: string
  readonly vhdr_sha256: string
  readonly eeg_slice_sha256: string
  readonly raw_bytes: number
  readonly channel_count: number
  readonly has_emg: boolean
  readonly channel_resolution_uv: number
  readonly car_scalp_channel_count: number
  readonly ridge_applied: number
  readonly min_cholesky_diag: number
  readonly ridge_applied_car: number
  readonly min_cholesky_diag_car: number
  readonly bandpower_scalp_mean_uv2: {
    readonly delta_1_4hz: number
    readonly theta_4_8hz: number
    readonly alpha_8_13hz: number
    readonly beta_13_30hz: number
    readonly gamma_30_45hz: number
    readonly broadband_1_45hz: number
    readonly delta_to_alpha_ratio: number
    readonly log_delta_to_alpha: number
  }
  readonly var_uv2: readonly number[]
  readonly var_uv2_car: readonly number[]
  readonly corr_ut: readonly number[]
  readonly corr_car_ut: readonly number[]
}

async function extractDs005620RestCondition(
  sub: string,
  bidsTag: string,
): Promise<{ readonly ok: true; readonly data: Ds005620FullCondExtracted } | { readonly ok: false; readonly reason: string }> {
  const vhdrKey = `ds005620/${sub}/eeg/${sub}_${bidsTag}_eeg.vhdr`
  const eegKey = `ds005620/${sub}/eeg/${sub}_${bidsTag}_eeg.eeg`
  const vhdrRes = await fetchCachedBuffer(`${S3_BASE}/${vhdrKey}`, resolve(RAW_ROOT, vhdrKey))
  const meta = parseVhdr(vhdrRes.buf.toString('utf8'))

  const hasEmg = meta.channels.some((c) => c.name === 'EMG')
  const periphNames = hasEmg ? DS005620_PERIPH_ALL : DS005620_PERIPH_EOG
  const targetNames = [...DS005620_SCALP_LEFT, ...DS005620_SCALP_RIGHT, ...periphNames]
  const targetIndices: number[] = []
  const targetRes: number[] = []
  for (const chName of targetNames) {
    const idx = meta.channels.findIndex((c) => c.name === chName)
    if (idx < 0) return { ok: false, reason: `missing channel ${chName} in ${bidsTag}` }
    targetIndices.push(idx)
    targetRes.push(meta.channels[idx]!.resolution)
  }

  const periphSet = new Set<string>(DS005620_PERIPH_ALL)
  const allScalpIndices: number[] = []
  const allScalpRes: number[] = []
  for (let idx = 0; idx < meta.channels.length; idx++) {
    const ch = meta.channels[idx]!
    if (!periphSet.has(ch.name)) {
      allScalpIndices.push(idx)
      allScalpRes.push(ch.resolution)
    }
  }

  const rawSr = Math.round(meta.samplingRateHz)
  const frameBytes = meta.numberOfChannels * 4
  const byteStart = 20 * rawSr * frameBytes
  const rawFrameCount = 20 * rawSr
  const byteEnd = byteStart + rawFrameCount * frameBytes - 1
  const rangeStr = `bytes=${byteStart}-${byteEnd}`
  const eegRes = await fetchCachedBuffer(
    `${S3_BASE}/${eegKey}`,
    resolve(RAW_ROOT, `${eegKey}.${byteStart}-${byteEnd}.bin`),
    { start: byteStart, end: byteEnd },
  )

  const decFactor = Math.round(rawSr / 250)
  const nOut = rawFrameCount / decFactor
  const decSignals: Float64Array[] = targetNames.map(() => new Float64Array(nOut))
  const carGlobalScalp = new Float64Array(nOut)
  const dv = new DataView(eegRes.buf.buffer, eegRes.buf.byteOffset, eegRes.buf.byteLength)
  const invScalp = 1.0 / allScalpIndices.length

  for (let outIdx = 0; outIdx < nOut; outIdx++) {
    const baseFrame = outIdx * decFactor
    for (let c = 0; c < targetIndices.length; c++) {
      const chIdx = targetIndices[c]!
      const resUv = targetRes[c]!
      let acc = 0
      for (let d = 0; d < decFactor; d++) {
        acc += dv.getFloat32((baseFrame + d) * frameBytes + chIdx * 4, true) * resUv
      }
      decSignals[c]![outIdx] = acc / decFactor
    }
    let carAcc = 0
    for (let d = 0; d < decFactor; d++) {
      const frameOff = (baseFrame + d) * frameBytes
      let frameSum = 0
      for (let s = 0; s < allScalpIndices.length; s++) {
        frameSum += dv.getFloat32(frameOff + allScalpIndices[s]! * 4, true) * allScalpRes[s]!
      }
      carAcc += frameSum * invScalp
    }
    carGlobalScalp[outIdx] = carAcc / decFactor
  }

  // Screen for flatline / zero-variance target channels before bandpass
  for (let c = 0; c < decSignals.length; c++) {
    const sig = decSignals[c]!
    let mn = Infinity
    let mx = -Infinity
    for (let t = 0; t < nOut; t++) {
      const v = sig[t]!
      if (v < mn) mn = v
      if (v > mx) mx = v
    }
    if (!Number.isFinite(mn) || !Number.isFinite(mx) || mx - mn < 1e-4) {
      return { ok: false, reason: `flatline/zero-variance channel ${targetNames[c]} in ${bidsTag}` }
    }
  }

  const filtered = decSignals.map((sig) => symmetricFftBandpass(sig, 250, 1.0, 45.0, 0.5, 2.0))
  const filteredCarRef = symmetricFftBandpass(carGlobalScalp, 250, 1.0, 45.0, 0.5, 2.0)
  const filteredCar = filtered.map((sig, idx) => {
    if (idx >= 12) return sig
    const out = new Float64Array(nOut)
    for (let t = 0; t < nOut; t++) out[t] = sig[t]! - filteredCarRef[t]!
    return out
  })

  let deltaSum = 0
  let thetaSum = 0
  let alphaSum = 0
  let betaSum = 0
  let gammaSum = 0
  let broadSum = 0
  for (let c = 0; c < 12; c++) {
    const bp = welchBandPowers(filtered[c]!, 250, 1024)
    deltaSum += bp.delta
    thetaSum += bp.theta
    alphaSum += bp.alpha
    betaSum += bp.beta
    gammaSum += bp.gamma
    broadSum += bp.broadband
  }
  const deltaMean = deltaSum / 12
  const thetaMean = thetaSum / 12
  const alphaMean = alphaSum / 12
  const betaMean = betaSum / 12
  const gammaMean = gammaSum / 12
  const broadMean = broadSum / 12
  const deltaAlphaRatio = deltaMean / alphaMean

  let uniRes: ReturnType<typeof computeCovAndCorr>
  let carRes: ReturnType<typeof computeCovAndCorr>
  try {
    uniRes = computeCovAndCorr(filtered, 7)
    carRes = computeCovAndCorr(filteredCar, 7)
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : String(err) }
  }

  return {
    ok: true,
    data: {
      byte_range: rangeStr,
      vhdr_sha256: vhdrRes.sha256,
      eeg_slice_sha256: eegRes.sha256,
      raw_bytes: eegRes.bytes,
      channel_count: targetNames.length,
      has_emg: hasEmg,
      channel_resolution_uv: targetRes[0]!,
      car_scalp_channel_count: allScalpIndices.length,
      ridge_applied: uniRes.ridgeApplied,
      min_cholesky_diag: uniRes.minCholeskyDiag,
      ridge_applied_car: carRes.ridgeApplied,
      min_cholesky_diag_car: carRes.minCholeskyDiag,
      bandpower_scalp_mean_uv2: {
        delta_1_4hz: roundTo(deltaMean, 5),
        theta_4_8hz: roundTo(thetaMean, 5),
        alpha_8_13hz: roundTo(alphaMean, 5),
        beta_13_30hz: roundTo(betaMean, 5),
        gamma_30_45hz: roundTo(gammaMean, 5),
        broadband_1_45hz: roundTo(broadMean, 5),
        delta_to_alpha_ratio: roundTo(deltaAlphaRatio, 5),
        log_delta_to_alpha: roundTo(Math.log(deltaAlphaRatio), 5),
      },
      var_uv2: uniRes.varUv2,
      var_uv2_car: carRes.varUv2,
      corr_ut: packStrictUpperTri(uniRes.corr, 7),
      corr_car_ut: packStrictUpperTri(carRes.corr, 7),
    },
  }
}

async function buildDs005620FullRestDataset(
  commit: boolean,
  descSha: string,
  partSha: string,
): Promise<void> {
  console.log(`[ds005620-full] Extracting all clean resting subjects from ${DS005620_CANDIDATES.length} non-excluded participants...`)
  const exclusions: { readonly subject_id: string; readonly reason: string }[] = [
    { subject_id: 'sub-1037', reason: 'excluded=True in participants.tsv' },
  ]
  const subjectsOut: {
    readonly subject_id: string
    readonly has_emg: boolean
    readonly awake_ec: Ds005620FullCondExtracted
    readonly propofol_sedation: Ds005620FullCondExtracted
  }[] = []

  for (let i = 0; i < DS005620_CANDIDATES.length; i += 4) {
    const batch = DS005620_CANDIDATES.slice(i, i + 4)
    const results = await Promise.all(
      batch.map(async (sub) => {
        const aw = await extractDs005620RestCondition(sub, 'task-awake_acq-EC')
        if (!aw.ok) return { sub, ok: false as const, reason: aw.reason }
        const sd = await extractDs005620RestCondition(sub, 'task-sed_acq-rest_run-1')
        if (!sd.ok) return { sub, ok: false as const, reason: sd.reason }
        if (aw.data.has_emg !== sd.data.has_emg) {
          return { sub, ok: false as const, reason: 'mismatched EMG presence between awake and sedation' }
        }
        return { sub, ok: true as const, awake: aw.data, sed: sd.data }
      }),
    )
    for (const r of results) {
      if (!r.ok) {
        console.log(`  [ds005620-full] EXCLUDED ${r.sub}: ${r.reason}`)
        exclusions.push({ subject_id: r.sub, reason: r.reason })
      } else {
        console.log(
          `  [ds005620-full] ${r.sub} (emg=${r.awake.has_emg}): alpha ${r.awake.bandpower_scalp_mean_uv2.alpha_8_13hz.toFixed(2)} -> ${r.sed.bandpower_scalp_mean_uv2.alpha_8_13hz.toFixed(2)} uV^2, chol=[${r.awake.min_cholesky_diag.toFixed(4)}, ${r.sed.min_cholesky_diag.toFixed(4)}]`,
        )
        subjectsOut.push({
          subject_id: r.sub,
          has_emg: r.awake.has_emg,
          awake_ec: r.awake,
          propofol_sedation: r.sed,
        })
      }
    }
  }

  const emgCount = subjectsOut.filter((s) => s.has_emg).length
  const payload = {
    schema: 'vibe-open-human-eeg-propofol-full-v1',
    dataset_id: 'ds005620',
    doi: 'doi:10.18112/openneuro.ds005620.v1.0.0',
    license: 'CC0',
    citation:
      'Bajwa, I. J., Nilsen, A. S., Skukies, R., Aamodt, A., Ernst, G., Storm, J. F., & Juel, B. E. (Univ. of Oslo), OpenNeuro ds005620 v1.0.0',
    s3_base_url: `${S3_BASE}/ds005620/`,
    dataset_description_sha256: descSha,
    participants_tsv_sha256: partSha,
    selection_protocol:
      'All clean non-excluded participants in ds005620 participants.tsv having strictly positive variance on all 12 bilateral scalp channels plus VEOG and HEOG (and EMG where present in the 65-channel montage) in both task-awake_acq-EC and task-sed_acq-rest_run-1.',
    exclusions,
    preprocessing: {
      epoch_window_sec: [20, 40],
      physical_units: 'brainvision_vhdr_resolution_0.1uV_applied_to_all_samples',
      decimation: 'exact_20_sample_boxcar_5000hz_to_250hz',
      filter: 'symmetric_fft_bandpass_1_45hz_mirror_padded_2s_hann_edge_0.5hz',
      psd_method: 'welch_hann_1024_samples_50pct_overlap',
      car_reference:
        '62_scalp_channel_global_common_average_reference_subtracted_from_12_scalp_channels_keeping_peripheral_channels_raw',
      matrix_note:
        'corr_ut and corr_car_ut store strict upper-triangular off-diagonal entries of the unit-diagonal symmetric 15x15 (has_emg=true, 105 entries) or 14x14 (has_emg=false, 91 entries) correlation matrices.',
    },
    channels_15: [...DS005620_SCALP_LEFT, ...DS005620_SCALP_RIGHT, ...DS005620_PERIPH_ALL],
    channels_14: [...DS005620_SCALP_LEFT, ...DS005620_SCALP_RIGHT, ...DS005620_PERIPH_EOG],
    scalp_channels: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    hemisphere_left: [0, 1, 2, 3, 4, 5],
    hemisphere_right: [6, 7, 8, 9, 10, 11],
    subject_count: subjectsOut.length,
    emg_subject_count: emgCount,
    subjects: subjectsOut,
  }

  mkdirSync(OUT_DIR, { recursive: true })
  const outPath = resolve(OUT_DIR, 'ds005620-propofol-full-cov.json')
  const text = formatCompactJson(payload)
  const kb = Buffer.byteLength(text, 'utf8') / 1024
  if (kb >= 220) {
    throw new Error(`ds005620-propofol-full-cov.json exceeded 220 KB cap: ${kb.toFixed(1)} KB`)
  }
  if (commit) {
    writeFileSync(outPath, text, 'utf8')
    console.log(`[ds005620-full] Wrote ${outPath} (${kb.toFixed(1)} KB, N=${subjectsOut.length}, emg=${emgCount})`)
  } else {
    console.log(`[ds005620-full] Dry-run complete (${kb.toFixed(1)} KB, N=${subjectsOut.length}, pass --commit to write)`)
  }
}

// =================================================================================================
// Part 2: OpenNeuro ds002721 FULL Affective Music Cohort (All 31 Participants, ~1,240 Trials)
// =================================================================================================

interface EdfParsed {
  readonly headerBytes: number
  readonly numRecords: number
  readonly recDurSec: number
  readonly numSignals: number
  readonly labels: readonly string[]
  readonly samplesPerRecord: readonly number[]
  readonly physMin: readonly number[]
  readonly physMax: readonly number[]
  readonly digMin: readonly number[]
  readonly digMax: readonly number[]
}

function parseEdfHeader(buf: Buffer): EdfParsed {
  const headerBytes = Number(buf.subarray(184, 192).toString('ascii').trim())
  const numRecords = Number(buf.subarray(236, 244).toString('ascii').trim())
  const recDurSec = Number(buf.subarray(244, 252).toString('ascii').trim())
  const numSignals = Number(buf.subarray(252, 256).toString('ascii').trim())
  if (!(headerBytes > 0 && numRecords > 0 && recDurSec > 0 && numSignals > 0)) {
    throw new Error(
      `Invalid EDF header: headerBytes=${headerBytes}, numRecords=${numRecords}, recDur=${recDurSec}, ns=${numSignals}`,
    )
  }
  const labels: string[] = []
  const physMin: number[] = []
  const physMax: number[] = []
  const digMin: number[] = []
  const digMax: number[] = []
  const samplesPerRecord: number[] = []

  let off = 256
  for (let i = 0; i < numSignals; i++) {
    labels.push(buf.subarray(off + i * 16, off + (i + 1) * 16).toString('ascii').trim())
  }
  off += numSignals * 16
  off += numSignals * 80
  off += numSignals * 8
  for (let i = 0; i < numSignals; i++) {
    physMin.push(Number(buf.subarray(off + i * 8, off + (i + 1) * 8).toString('ascii').trim()))
  }
  off += numSignals * 8
  for (let i = 0; i < numSignals; i++) {
    physMax.push(Number(buf.subarray(off + i * 8, off + (i + 1) * 8).toString('ascii').trim()))
  }
  off += numSignals * 8
  for (let i = 0; i < numSignals; i++) {
    digMin.push(Number(buf.subarray(off + i * 8, off + (i + 1) * 8).toString('ascii').trim()))
  }
  off += numSignals * 8
  for (let i = 0; i < numSignals; i++) {
    digMax.push(Number(buf.subarray(off + i * 8, off + (i + 1) * 8).toString('ascii').trim()))
  }
  off += numSignals * 8
  off += numSignals * 80
  for (let i = 0; i < numSignals; i++) {
    samplesPerRecord.push(Number(buf.subarray(off + i * 8, off + (i + 1) * 8).toString('ascii').trim()))
  }

  return {
    headerBytes,
    numRecords,
    recDurSec,
    numSignals,
    labels,
    samplesPerRecord,
    physMin,
    physMax,
    digMin,
    digMax,
  }
}

function extractEdfChannelsDecimated250(
  buf: Buffer,
  targetNames: readonly string[],
): { readonly srHz: number; readonly signals: readonly Float64Array[]; readonly durationSec: number } {
  const hdr = parseEdfHeader(buf)
  const targetIndices: number[] = []
  for (const name of targetNames) {
    const idx = hdr.labels.findIndex((lbl) => lbl.toUpperCase() === name.toUpperCase())
    if (idx < 0) {
      throw new Error(`EDF missing channel '${name}' (found: ${hdr.labels.join(', ')})`)
    }
    targetIndices.push(idx)
  }

  const recSignalByteOff: number[] = []
  let recTotalBytes = 0
  for (let i = 0; i < hdr.numSignals; i++) {
    recSignalByteOff.push(recTotalBytes)
    recTotalBytes += hdr.samplesPerRecord[i]! * 2
  }

  const rawSr = hdr.samplesPerRecord[targetIndices[0]!]! / hdr.recDurSec
  const decFactor = Math.round(rawSr / 250)
  if (decFactor * 250 !== rawSr) {
    throw new Error(`Unexpected EDF sampling rate ${rawSr} Hz`)
  }
  const sprTarget = hdr.samplesPerRecord[targetIndices[0]!]!
  const decSpr = sprTarget / decFactor
  const totalOut = hdr.numRecords * decSpr
  const signals = targetIndices.map(() => new Float64Array(totalOut))

  const gains = targetIndices.map(
    (idx) => (hdr.physMax[idx]! - hdr.physMin[idx]!) / (hdr.digMax[idx]! - hdr.digMin[idx]!),
  )
  const offsets = targetIndices.map((idx, c) => hdr.physMin[idx]! - hdr.digMin[idx]! * gains[c]!)

  for (let rec = 0; rec < hdr.numRecords; rec++) {
    const recBase = hdr.headerBytes + rec * recTotalBytes
    const outBase = rec * decSpr
    for (let c = 0; c < targetIndices.length; c++) {
      const sigIdx = targetIndices[c]!
      const sigBase = recBase + recSignalByteOff[sigIdx]!
      const gain = gains[c]!
      const offset = offsets[c]!
      const dst = signals[c]!
      for (let d = 0; d < decSpr; d++) {
        let acc = 0
        const sampleStart = d * decFactor
        for (let k = 0; k < decFactor; k++) {
          const dig = buf.readInt16LE(sigBase + (sampleStart + k) * 2)
          acc += offset + gain * dig
        }
        dst[outBase + d] = acc / decFactor
      }
    }
  }

  return { srHz: 250, signals, durationSec: hdr.numRecords * hdr.recDurSec }
}

interface DecodedMusicTrial {
  readonly run: string
  readonly onset_sec: number
  readonly pleasant: number
  readonly energetic: number
  readonly tense: number
  readonly angry: number
  readonly afraid: number
  readonly happy: number
  readonly sad: number
  readonly tender: number
}

// Verified OpenNeuro ds002721 live events.tsv permutation vs events.json:
// 800=happy, 801=sad, 802=angry, 803=afraid, 804=tender, 805=pleasant, 806=energetic, 807=tense.
const DS002721_JSON_TO_LIVE_CODE: readonly (readonly [number, number])[] = [
  [800, 805], // pleasant
  [801, 806], // energetic
  [802, 807], // tense
  [803, 802], // angry
  [804, 803], // afraid
  [805, 800], // happy
  [806, 801], // sad
  [807, 804], // tender
]

function parseDs002721Events(
  tsv: string,
  run: string,
): { readonly trials: DecodedMusicTrial[]; readonly trial0Matches: number; readonly trial0Total: number } {
  const rows: { readonly onset: number; readonly code: number }[] = []
  const lines = tsv.trim().split(/\r?\n/)
  for (let i = 1; i < lines.length; i++) {
    const parts = (lines[i] ?? '').trim().split('\t')
    if (parts.length < 3) continue
    const onset = Number(parts[0])
    const code = Number(parts[2])
    if (!Number.isFinite(onset) || !Number.isFinite(code)) continue
    if (code === 257 || code === 259 || code === 263) continue
    rows.push({ onset, code })
  }

  const starts = rows.filter((r) => r.code === 788)
  const trials: DecodedMusicTrial[] = []
  let trial0Matches = 0
  let trial0Total = 0

  for (let i = 0; i < starts.length; i++) {
    const t0 = starts[i]!.onset
    const t1 = i + 1 < starts.length ? starts[i + 1]!.onset : Infinity
    const slice = rows.filter((r) => r.onset >= t0 && r.onset < t1)

    const groups: { readonly t: number; readonly codes: number[] }[] = []
    for (const ev of slice) {
      const last = groups[groups.length - 1]
      if (last && Math.abs(last.t - ev.onset) < 0.002) {
        last.codes.push(ev.code)
      } else {
        groups.push({ t: ev.onset, codes: [ev.code] })
      }
    }

    let currentQ: number | null = null
    let saw1092 = false
    const answers = new Map<number, number>()
    const q900 = new Map<number, number>()
    for (const g of groups) {
      const qCode = g.codes.find((c) => c >= 800 && c <= 807)
      const r900 = g.codes.find((c) => c >= 901 && c <= 909)
      if (i === 0 && qCode !== undefined && r900 !== undefined && !q900.has(qCode)) {
        q900.set(qCode, r900 - 900)
      }
      if (g.codes.includes(1092)) {
        saw1092 = true
        continue
      }
      const r833 = g.codes.find((c) => c >= 833 && c <= 841)
      if (r833 !== undefined && currentQ !== null && !answers.has(currentQ)) {
        answers.set(currentQ, r833 - 832)
      }
      if (saw1092 && qCode !== undefined && r833 === undefined) {
        currentQ = qCode
        saw1092 = false
      }
    }

    if (i === 0 && q900.size > 0) {
      for (const [qJson, qLive] of DS002721_JSON_TO_LIVE_CODE) {
        const v900 = q900.get(qJson)
        const v833 = answers.get(qLive)
        if (v900 !== undefined && v833 !== undefined) {
          trial0Total++
          if (v900 === v833) trial0Matches++
        }
      }
    }

    const happy = answers.get(800)
    const sad = answers.get(801)
    const angry = answers.get(802)
    const afraid = answers.get(803)
    const tender = answers.get(804)
    const pleasant = answers.get(805)
    const energetic = answers.get(806)
    const tense = answers.get(807)
    if (
      pleasant !== undefined &&
      energetic !== undefined &&
      tense !== undefined &&
      angry !== undefined &&
      afraid !== undefined &&
      happy !== undefined &&
      sad !== undefined &&
      tender !== undefined
    ) {
      trials.push({
        run,
        onset_sec: roundTo(t0, 2),
        pleasant,
        energetic,
        tense,
        angry,
        afraid,
        happy,
        sad,
        tender,
      })
    }
  }
  return { trials, trial0Matches, trial0Total }
}

function sliceFloat64(src: Float64Array, startIdx: number, len: number): Float64Array {
  const out = new Float64Array(len)
  for (let i = 0; i < len; i++) {
    out[i] = src[startIdx + i]!
  }
  return out
}

async function extractDs002721Subject(sub: string): Promise<{
  readonly record: unknown
  readonly trial0Matches: number
  readonly trial0Total: number
}> {
  // 1. Baseline resting run1: matched 120 s window t = 20..140 s (or clipped cleanly if shorter)
  const run1Key = `ds002721/${sub}/eeg/${sub}_task-run1_eeg.edf`
  const run1Res = await fetchCachedBuffer(`${S3_BASE}/${run1Key}`, resolve(RAW_ROOT, run1Key))
  const run1Data = extractEdfChannelsDecimated250(run1Res.buf, DS002721_CHANNELS)
  const availSamples = run1Data.signals[0]!.length
  const baseStart = Math.min(20 * 250, Math.max(0, availSamples - 60 * 250))
  const baseLen = Math.min(120 * 250, availSamples - baseStart)
  const baseFiltered = run1Data.signals.map((sig) =>
    symmetricFftBandpass(sliceFloat64(sig, baseStart, baseLen), 250, 1.0, 45.0, 0.5, 2.0),
  )
  const baseCov = computeCovAndCorr(baseFiltered, 6)

  const rawTrials: {
    readonly trial: DecodedMusicTrial
    readonly lnAlphaF3: number
    readonly lnAlphaF4: number
    readonly lnBgLeft: number
    readonly lnBgRight: number
    readonly lnDelta: number
    readonly lnTheta: number
  }[] = []
  const runProv: {
    readonly run: string
    readonly edf_sha256: string
    readonly edf_bytes: number
    readonly events_sha256: string
  }[] = []

  const pooledEpList: Float64Array[][] = DS002721_CHANNELS.map(() => [])
  let trial0Matches = 0
  let trial0Total = 0

  for (const run of ['run2', 'run3', 'run4', 'run5'] as const) {
    const edfKey = `ds002721/${sub}/eeg/${sub}_task-${run}_eeg.edf`
    const evKey = `ds002721/${sub}/eeg/${sub}_task-${run}_events.tsv`
    const edfRes = await fetchCachedBuffer(`${S3_BASE}/${edfKey}`, resolve(RAW_ROOT, edfKey))
    const evRes = await fetchCachedBuffer(`${S3_BASE}/${evKey}`, resolve(RAW_ROOT, evKey))
    runProv.push({
      run,
      edf_sha256: edfRes.sha256,
      edf_bytes: edfRes.bytes,
      events_sha256: evRes.sha256,
    })

    const edfData = extractEdfChannelsDecimated250(edfRes.buf, DS002721_CHANNELS)
    const parsed = parseDs002721Events(evRes.buf.toString('utf8'), run)
    trial0Matches += parsed.trial0Matches
    trial0Total += parsed.trial0Total

    const sigLen = edfData.signals[0]!.length
    for (const tr of parsed.trials) {
      const epStart = Math.round((tr.onset_sec + 1.0) * 250)
      const epLen = 12 * 250
      if (epStart < 0 || epStart + epLen > sigLen) continue

      const f3Ep = symmetricFftBandpass(sliceFloat64(edfData.signals[0]!, epStart, epLen), 250, 1.0, 45.0, 0.5, 2.0)
      const f7Ep = symmetricFftBandpass(sliceFloat64(edfData.signals[1]!, epStart, epLen), 250, 1.0, 45.0, 0.5, 2.0)
      const t3Ep = symmetricFftBandpass(sliceFloat64(edfData.signals[3]!, epStart, epLen), 250, 1.0, 45.0, 0.5, 2.0)
      const f4Ep = symmetricFftBandpass(sliceFloat64(edfData.signals[6]!, epStart, epLen), 250, 1.0, 45.0, 0.5, 2.0)
      const f8Ep = symmetricFftBandpass(sliceFloat64(edfData.signals[7]!, epStart, epLen), 250, 1.0, 45.0, 0.5, 2.0)
      const t4Ep = symmetricFftBandpass(sliceFloat64(edfData.signals[9]!, epStart, epLen), 250, 1.0, 45.0, 0.5, 2.0)

      const f3Bp = welchBandPowers(f3Ep, 250, 512)
      const f7Bp = welchBandPowers(f7Ep, 250, 512)
      const t3Bp = welchBandPowers(t3Ep, 250, 512)
      const f4Bp = welchBandPowers(f4Ep, 250, 512)
      const f8Bp = welchBandPowers(f8Ep, 250, 512)
      const t4Bp = welchBandPowers(t4Ep, 250, 512)

      const meanDelta = (f3Bp.delta + f7Bp.delta + t3Bp.delta + f4Bp.delta + f8Bp.delta + t4Bp.delta) / 6.0
      const meanTheta = (f3Bp.theta + f7Bp.theta + t3Bp.theta + f4Bp.theta + f8Bp.theta + t4Bp.theta) / 6.0

      rawTrials.push({
        trial: tr,
        lnAlphaF3: Math.log(f3Bp.alpha),
        lnAlphaF4: Math.log(f4Bp.alpha),
        lnBgLeft: Math.log(f7Bp.betaGamma + t3Bp.betaGamma),
        lnBgRight: Math.log(f8Bp.betaGamma + t4Bp.betaGamma),
        lnDelta: Math.log(meanDelta),
        lnTheta: Math.log(meanTheta),
      })

      if (pooledEpList[0]!.length < 10) {
        for (let c = 0; c < DS002721_CHANNELS.length; c++) {
          const epFiltered = symmetricFftBandpass(
            sliceFloat64(edfData.signals[c]!, epStart, epLen),
            250,
            1.0,
            45.0,
            0.5,
            2.0,
          )
          pooledEpList[c]!.push(epFiltered)
        }
      }
    }
  }

  const pooledCount = pooledEpList[0]!.length
  const epLen = 12 * 250
  const musicPooled = DS002721_CHANNELS.map((_, c) => {
    const out = new Float64Array(pooledCount * epLen)
    const chunks = pooledEpList[c]!
    for (let k = 0; k < pooledCount; k++) out.set(chunks[k]!, k * epLen)
    return out
  })
  const musicCov = computeCovAndCorr(musicPooled, 6)

  const nT = rawTrials.length
  const plsSorted = rawTrials.map((r) => r.trial.pleasant).sort((a, b) => a - b)
  const ensSorted = rawTrials.map((r) => r.trial.energetic).sort((a, b) => a - b)
  const medP = (plsSorted[Math.floor((nT - 1) / 2)]! + plsSorted[Math.floor(nT / 2)]!) / 2
  const medE = (ensSorted[Math.floor((nT - 1) / 2)]! + ensSorted[Math.floor(nT / 2)]!) / 2
  const meanP = rawTrials.reduce((a, r) => a + r.trial.pleasant, 0) / nT
  const meanE = rawTrials.reduce((a, r) => a + r.trial.energetic, 0) / nT

  const trialRows: (readonly number[])[] = rawTrials.map((r) => [
    Number(r.trial.run.replace('run', '')),
    r.trial.onset_sec,
    r.trial.pleasant,
    r.trial.energetic,
    r.trial.tense,
    r.trial.angry,
    r.trial.afraid,
    r.trial.happy,
    r.trial.sad,
    r.trial.tender,
    roundTo(r.lnAlphaF3, 5),
    roundTo(r.lnAlphaF4, 5),
    roundTo(r.lnBgLeft, 5),
    roundTo(r.lnBgRight, 5),
    roundTo(r.lnDelta, 5),
    roundTo(r.lnTheta, 5),
  ])

  const cellCounts = { pH: 0, pL: 0, nH: 0, nL: 0 }
  for (const tr of trialRows) {
    const pl = tr[2]!
    const en = tr[3]!
    const posV = pl > medP || (pl === medP && pl >= meanP)
    const hiA = en > medE || (en === medE && en >= meanE)
    const cell: 'pH' | 'pL' | 'nH' | 'nL' = posV ? (hiA ? 'pH' : 'pL') : hiA ? 'nH' : 'nL'
    cellCounts[cell]++
  }
  const valid2x2 = cellCounts.pH > 0 && cellCounts.pL > 0 && cellCounts.nH > 0 && cellCounts.nL > 0

  console.log(
    `  [ds002721-full] ${sub}: trials=${trialRows.length} t0=${trial0Matches}/${trial0Total} cells=[+H:${cellCounts.pH},+L:${cellCounts.pL},-H:${cellCounts.nH},-L:${cellCounts.nL}] valid=${valid2x2} chol=[${baseCov.minCholeskyDiag.toFixed(4)},${musicCov.minCholeskyDiag.toFixed(4)}]`,
  )

  return {
    record: {
      subject_id: sub,
      baseline_run1: {
        edf_sha256: run1Res.sha256,
        edf_bytes: run1Res.bytes,
        samples_decimated: baseLen,
        ridge_applied: baseCov.ridgeApplied,
        min_cholesky_diag: baseCov.minCholeskyDiag,
        var_uv2: baseCov.varUv2,
        corr_12x12_ut: packStrictUpperTri(baseCov.corr, 6),
      },
      music_pooled: {
        epochs_pooled: pooledCount,
        samples_decimated: pooledCount * epLen,
        ridge_applied: musicCov.ridgeApplied,
        min_cholesky_diag: musicCov.minCholeskyDiag,
        var_uv2: musicCov.varUv2,
        corr_12x12_ut: packStrictUpperTri(musicCov.corr, 6),
      },
      music_runs_provenance: runProv,
      rating_thresholds: {
        median_pleasant: medP,
        mean_pleasant: roundTo(meanP, 4),
        median_energetic: medE,
        mean_energetic: roundTo(meanE, 4),
      },
      cell_counts: cellCounts,
      valid_2x2: valid2x2,
      trial_count: trialRows.length,
      trials: trialRows,
    },
    trial0Matches,
    trial0Total,
  }
}

async function buildDs002721FullDataset(commit: boolean): Promise<void> {
  console.log(`[ds002721-full] Extracting all ${DS002721_SUBJECTS.length} human participants (Baseline run1 + Music run2..run5)...`)
  const descRes = await fetchCachedBuffer(
    `${S3_BASE}/ds002721/dataset_description.json`,
    resolve(RAW_ROOT, 'ds002721/dataset_description.json'),
  )
  const partRes = await fetchCachedBuffer(
    `${S3_BASE}/ds002721/participants.tsv`,
    resolve(RAW_ROOT, 'ds002721/participants.tsv'),
  )

  const subjectsOut: unknown[] = []
  let totalMatches = 0
  let totalChecked = 0
  let totalTrials = 0

  // Deterministic batches of 3 subjects to keep peak RAM light and S3 throughput steady
  for (let i = 0; i < DS002721_SUBJECTS.length; i += 3) {
    const batch = DS002721_SUBJECTS.slice(i, i + 3)
    const res = await Promise.all(batch.map((sub) => extractDs002721Subject(sub)))
    for (const r of res) {
      subjectsOut.push(r.record)
      totalMatches += r.trial0Matches
      totalChecked += r.trial0Total
      totalTrials += (r.record as { readonly trial_count: number }).trial_count
    }
  }

  if (totalChecked === 0 || totalMatches !== totalChecked) {
    throw new Error(
      `Trial-0 833..841 vs 901..909 bijection mismatch: ${totalMatches}/${totalChecked}`,
    )
  }
  console.log(
    `[ds002721-full] Verified Trial-0 833..841 vs 901..909 bijection: ${totalMatches}/${totalChecked} (100.00%), total_trials=${totalTrials}`,
  )

  const payload = {
    schema: 'vibe-open-human-eeg-affective-full-v1',
    dataset_id: 'ds002721',
    doi: 'doi:10.18112/openneuro.ds002721.v1.0.1',
    license: 'CC0 (dataset_description.json) / CC-BY-4.0 (README Section 3, full attribution preserved)',
    citation:
      'Daly, I., Nicolaou, N., Williams, D., Hwang, F., Kirke, A., Miranda, E., & Nasuto, S. J. (Univ. of Reading), OpenNeuro ds002721 v1.0.1',
    s3_base_url: `${S3_BASE}/ds002721/`,
    dataset_description_sha256: descRes.sha256,
    participants_tsv_sha256: partRes.sha256,
    trial0_cross_check_matches: totalMatches,
    trial0_cross_check_total: totalChecked,
    total_trials: totalTrials,
    selection_protocol:
      'All 31 consecutive participants (sub-01 through sub-31) from OpenNeuro ds002721 participants.tsv with zero subject exclusions, baseline run1 plus all 4 music runs (run2 through run5).',
    preprocessing: {
      decimation: 'exact_4_sample_boxcar_1000hz_to_250hz',
      trial_epoch_window_sec: [1.0, 13.0],
      trial_bandpass_filter: 'symmetric_fft_bandpass_1_45hz_mirror_padded_2s_hann_edge_0.5hz',
      psd_method: 'welch_hann_512_samples_50pct_overlap_on_bandpassed_1_45hz_epochs',
      music_pooled_note:
        'music_pooled stores the 120 s duration-matched run2 music covariance (10 epochs of 12 s = 30,000 samples at 250 Hz), exactly matching the 120 s duration of baseline_run1.',
      delta_band_hz: [1, 4],
      theta_band_hz: [4, 8],
      alpha_band_hz: [8, 13],
      beta_gamma_band_hz: [14, 45],
      rating_decoding:
        'Live events.tsv emits the 5 discrete emotions first and 3 dimensional scales second (800=happy, 801=sad, 802=angry, 803=afraid, 804=tender, 805=pleasant, 806=energetic, 807=tense), verified 100% exact against Trial-0 901..909 summary codes across all runs.',
      trial_columns: [
        'run_num',
        'onset_sec',
        'pleasant',
        'energetic',
        'tense',
        'angry',
        'afraid',
        'happy',
        'sad',
        'tender',
        'ln_alpha_f3',
        'ln_alpha_f4',
        'ln_bg_left_f7t3',
        'ln_bg_right_f8t4',
        'ln_delta_ft6',
        'ln_theta_ft6',
      ],
    },
    channels: DS002721_CHANNELS,
    hemisphere_left: [0, 1, 2, 3, 4, 5],
    hemisphere_right: [6, 7, 8, 9, 10, 11],
    subject_count: subjectsOut.length,
    subjects: subjectsOut,
  }

  mkdirSync(OUT_DIR, { recursive: true })
  const outPath = resolve(OUT_DIR, 'ds002721-affective-full.json')
  const text = formatCompactJson(payload)
  const kb = Buffer.byteLength(text, 'utf8') / 1024
  if (kb >= 280) {
    throw new Error(`ds002721-affective-full.json exceeded 280 KB cap: ${kb.toFixed(1)} KB`)
  }
  if (commit) {
    writeFileSync(outPath, text, 'utf8')
    console.log(`[ds002721-full] Wrote ${outPath} (${kb.toFixed(1)} KB, N=${subjectsOut.length}, trials=${totalTrials})`)
  } else {
    console.log(`[ds002721-full] Dry-run complete (${kb.toFixed(1)} KB, pass --commit to write)`)
  }
}

/** Compact JSON serializer keeping primitive arrays on single lines for bounded artifact size. */
function formatCompactJson(value: unknown, indent = 0): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value)
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    const allPrimitives = value.every((v) => v === null || typeof v !== 'object')
    if (allPrimitives) {
      return `[${value.map((v) => JSON.stringify(v)).join(',')}]`
    }
    const pad = ' '.repeat(indent + 2)
    const closePad = ' '.repeat(indent)
    const items = value.map((v) => `${pad}${formatCompactJson(v, indent + 2)}`)
    return `[\n${items.join(',\n')}\n${closePad}]`
  }
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return '{}'
  const pad = ' '.repeat(indent + 2)
  const closePad = ' '.repeat(indent)
  const lines = entries.map(
    ([k, v]) => `${pad}${JSON.stringify(k)}: ${formatCompactJson(v, indent + 2)}`,
  )
  return `{\n${lines.join(',\n')}\n${closePad}}`
}

async function main(): Promise<void> {
  const commit = process.argv.includes('--commit')
  const t0 = performance.now()

  const ds5620Desc = await fetchCachedBuffer(
    `${S3_BASE}/ds005620/dataset_description.json`,
    resolve(RAW_ROOT, 'ds005620/dataset_description.json'),
  )
  const ds5620Part = await fetchCachedBuffer(
    `${S3_BASE}/ds005620/participants.tsv`,
    resolve(RAW_ROOT, 'ds005620/participants.tsv'),
  )

  await buildDs005620TmsDataset(commit, ds5620Desc.sha256, ds5620Part.sha256)
  await buildDs005620FullRestDataset(commit, ds5620Desc.sha256, ds5620Part.sha256)
  await buildDs002721FullDataset(commit)

  const sec = (performance.now() - t0) / 1000
  console.log(`Done extracting multi-cohort OpenNeuro human EEG + TMS-EEG datasets in ${sec.toFixed(1)} s (commit=${commit}).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
