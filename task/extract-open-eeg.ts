// =================================================================================================
// DETERMINISTIC OPEN-ACCESS HUMAN EEG EXTRACTOR (OPENNEURO ds005620 & ds002721)
// =================================================================================================
//
// Zero external package dependencies (Node built-ins only), strictly deterministic (zero PRNG),
// zero working-directory dependence (resolves paths via import.meta.url).
//
// Downloads raw CC0 public-domain human EEG files from OpenNeuro S3 into gitignored `tmp/eeg-raw/`
// and deterministically extracts two compact, SHA-256-provenanced derived datasets into
// `note/data/eeg/`:
//   1. `note/data/eeg/ds005620-propofol-cov.json`:
//      10 consecutive non-excluded human participants from OpenNeuro ds005620
//      (doi:10.18112/openneuro.ds005620.v1.0.0; Bajwa et al., Univ. of Oslo),
//      paired Awake Eyes-Closed (`task-awake_acq-EC`) vs Propofol Sedation Rest
//      (`task-sed_acq-rest_run-1`), exact 20 s slice (t = 20..40 s, 5000 Hz -> 250 Hz),
//      12 symmetric bilateral 10-10 scalp channels + 3 real peripheral channels (VEOG, HEOG, EMG).
//   2. `note/data/eeg/ds002721-affective-valence.json`:
//      10 consecutive human participants (`sub-01`..`sub-10`) from OpenNeuro ds002721
//      (doi:10.18112/openneuro.ds002721.v1.0.1; Daly et al., Univ. of Reading),
//      baseline resting run (`run1`) + all 4 music listening runs (`run2`..`run5`, 40 trials/subj),
//      12 symmetric bilateral 10-20 scalp channels, exact trial-level FAA (F4/F3 alpha) and
//      frontotemporal beta/gamma asymmetry (F8+T4 vs F7+T3) paired with all 8 self-reported
//      affective Likert ratings (1..9) using the Trial-0 320/320-verified live event mapping
//      (800=happy, 801=sad, 802=angry, 803=afraid, 804=tender, 805=pleasant, 806=energetic, 807=tense).
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/extract-open-eeg.ts [--commit]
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

// Cohort 1: First 10 consecutive non-excluded participants in ds005620 participants.tsv
// having all 12 symmetric scalp channels + all 3 peripheral channels (VEOG, HEOG, EMG)
// with strictly positive signal variance in both task-awake_acq-EC and task-sed_acq-rest_run-1.
// (sub-1036 is 64-channel without EMG; sub-1037 has excluded=True in participants.tsv;
//  sub-1055 has a flatline zero-variance T7 channel in the raw recording.)
const DS005620_SUBJECTS = [
  'sub-1010',
  'sub-1016',
  'sub-1017',
  'sub-1022',
  'sub-1024',
  'sub-1033',
  'sub-1045',
  'sub-1046',
  'sub-1054',
  'sub-1057',
] as const

const DS005620_SCALP_LEFT = ['F3', 'F7', 'C3', 'T7', 'P3', 'O1'] as const
const DS005620_SCALP_RIGHT = ['F4', 'F8', 'C4', 'T8', 'P4', 'O2'] as const
const DS005620_PERIPH = ['VEOG', 'HEOG', 'EMG'] as const
const DS005620_CHANNELS = [
  ...DS005620_SCALP_LEFT,
  ...DS005620_SCALP_RIGHT,
  ...DS005620_PERIPH,
] as const

// Cohort 2: First 10 consecutive participants in ds002721 participants.tsv (zero exclusions).
const DS002721_SUBJECTS = [
  'sub-01',
  'sub-02',
  'sub-03',
  'sub-04',
  'sub-05',
  'sub-06',
  'sub-07',
  'sub-08',
  'sub-09',
  'sub-10',
] as const

const DS002721_SCALP_LEFT = ['F3', 'F7', 'C3', 'T3', 'P3', 'O1'] as const
const DS002721_SCALP_RIGHT = ['F4', 'F8', 'C4', 'T4', 'P4', 'O2'] as const
const DS002721_CHANNELS = [...DS002721_SCALP_LEFT, ...DS002721_SCALP_RIGHT] as const

// =================================================================================================
// Caching HTTP Fetcher & SHA-256 Digest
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
  const res = await fetch(url, { headers })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`)
  }
  const buf = Buffer.from(await res.arrayBuffer())
  if (byteRange) {
    const expectedLen = byteRange.end - byteRange.start + 1
    if (buf.length !== expectedLen) {
      throw new Error(`Range length mismatch for ${url}: got ${buf.length}, expected ${expectedLen}`)
    }
  }
  writeFileSync(cachePath, buf)
  return { buf, sha256: sha256Hex(buf), bytes: buf.length }
}

// =================================================================================================
// Deterministic Zero-Dependency Radix-2 FFT, Zero-Phase Bandpass & Welch PSD
// =================================================================================================

function nextPow2(n: number): number {
  let p = 1
  while (p < n) p <<= 1
  return p
}

/** In-place iterative Cooley-Tukey radix-2 FFT (inverse = true divides by N). */
function fftRadix2(re: Float64Array, im: Float64Array, inverse: boolean): void {
  const n = re.length
  if (n <= 1) return

  // Bit-reversal permutation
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

/** Smooth raised-cosine frequency taper in [fLo, fHi] with transition width `edgeHz`. */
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

/** Deterministic zero-phase FFT bandpass filter with demean and symmetric reflection (mirror) padding. */
function zeroPhaseBandpass(
  signal: Float64Array,
  srHz: number,
  fLo: number,
  fHi: number,
  edgeHz = 0.5,
): Float64Array {
  const n = signal.length
  let mean = 0
  for (let i = 0; i < n; i++) mean += signal[i]!
  mean /= n

  const pad = Math.min(n - 1, Math.round(srHz * 2))
  const nPadded = n + 2 * pad
  const nFft = nextPow2(nPadded)
  const re = new Float64Array(nFft)
  const im = new Float64Array(nFft)
  // Left reflection: x[pad], x[pad-1], ..., x[1]
  for (let k = 0; k < pad; k++) {
    re[k] = signal[pad - k]! - mean
  }
  // Center signal: x[0], ..., x[n-1]
  for (let i = 0; i < n; i++) {
    re[pad + i] = signal[i]! - mean
  }
  // Right reflection: x[n-2], x[n-3], ..., x[n-1-pad]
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

/** Deterministic Welch Hann-windowed one-sided PSD returning bandpower sums (uV^2). */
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

/** Verify strict positive definiteness via Cholesky decomposition. */
function isSpdCholesky(mat: readonly (readonly number[])[]): { readonly ok: boolean; readonly minDiag: number } {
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

/** Exact unbiased sample covariance, standardized correlation matrix, and SPD check. */
function computeCovAndCorr(signals: readonly Float64Array[]): {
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
    if (!(v > 0 && Number.isFinite(v))) {
      throw new Error(`Zero or non-finite variance on channel ${i}: ${v}`)
    }
    varUv2[i] = v
  }
  const corr: number[][] = Array.from({ length: m }, () => new Array<number>(m).fill(0))
  for (let i = 0; i < m; i++) {
    corr[i]![i] = 1.0
    for (let j = i + 1; j < m; j++) {
      const r = cov[i]![j]! / Math.sqrt(varUv2[i]! * varUv2[j]!)
      const rounded = roundTo(r, 9)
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
          corr[i]![j] = roundTo(corr[i]![j]! / (1.0 + ridgeApplied), 9)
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
    varUv2: varUv2.map((v) => roundTo(v, 6)),
    ridgeApplied,
    minCholeskyDiag: roundTo(chk.minDiag, 9),
  }
}

// =================================================================================================
// Cohort 1: OpenNeuro ds005620 (BrainVision MULTIPLEXED IEEE_FLOAT_32)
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
        channels.push({ name, resolution: Number.isFinite(resolution) && resolution > 0 ? resolution : 1.0 })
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

interface Ds005620ConditionExtracted {
  readonly condition: 'awake_ec' | 'propofol_sedation'
  readonly s3_vhdr_url: string
  readonly s3_eeg_url: string
  readonly byte_range: string
  readonly vhdr_sha256: string
  readonly eeg_slice_sha256: string
  readonly raw_bytes: number
  readonly raw_sr_hz: number
  readonly decimated_sr_hz: number
  readonly epoch_sec: number
  readonly samples_decimated: number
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
  readonly corr_15x15: readonly (readonly number[])[]
  readonly corr_15x15_car_ut: readonly number[]
}

function packStrictUpperTri(mat: readonly (readonly number[])[]): number[] {
  const n = mat.length
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    const row = mat[i]!
    for (let j = i + 1; j < n; j++) {
      out.push(row[j]!)
    }
  }
  return out
}

async function extractDs005620Condition(
  sub: string,
  condKey: 'awake_ec' | 'propofol_sedation',
  bidsTag: string,
): Promise<Ds005620ConditionExtracted> {
  const vhdrKey = `ds005620/${sub}/eeg/${sub}_${bidsTag}_eeg.vhdr`
  const eegKey = `ds005620/${sub}/eeg/${sub}_${bidsTag}_eeg.eeg`
  const vhdrUrl = `${S3_BASE}/${vhdrKey}`
  const eegUrl = `${S3_BASE}/${eegKey}`

  const vhdrCache = resolve(RAW_ROOT, vhdrKey)
  const vhdrRes = await fetchCachedBuffer(vhdrUrl, vhdrCache)
  const meta = parseVhdr(vhdrRes.buf.toString('utf8'))

  const targetIndices: number[] = []
  const targetResolutions: number[] = []
  for (const chName of DS005620_CHANNELS) {
    const idx = meta.channels.findIndex((c) => c.name === chName)
    if (idx < 0) {
      throw new Error(`Channel ${chName} missing in ${vhdrKey}`)
    }
    targetIndices.push(idx)
    targetResolutions.push(meta.channels[idx]!.resolution)
  }

  // All scalp EEG channels in the montage (excluding peripheral VEOG/HEOG/EMG) for full-rank 62-ch CAR
  const periphSet = new Set<string>(DS005620_PERIPH)
  const allScalpIndices: number[] = []
  const allScalpResolutions: number[] = []
  for (let idx = 0; idx < meta.channels.length; idx++) {
    const ch = meta.channels[idx]!
    if (!periphSet.has(ch.name)) {
      allScalpIndices.push(idx)
      allScalpResolutions.push(ch.resolution)
    }
  }
  if (allScalpIndices.length < 32) {
    throw new Error(`Expected >= 32 scalp channels for CAR in ${vhdrKey}, got ${allScalpIndices.length}`)
  }

  // Exact 20 s slice at t = 20..40 s (100,000 raw samples @ 5000 Hz)
  const epochStartSec = 20
  const epochDurSec = 20
  const rawSamplesPerSec = Math.round(meta.samplingRateHz)
  const bytesPerSampleFrame = meta.numberOfChannels * 4
  const byteStart = epochStartSec * rawSamplesPerSec * bytesPerSampleFrame
  const rawFrameCount = epochDurSec * rawSamplesPerSec
  const byteEnd = byteStart + rawFrameCount * bytesPerSampleFrame - 1
  const rangeStr = `bytes=${byteStart}-${byteEnd}`

  const eegCache = resolve(RAW_ROOT, `${eegKey}.${byteStart}-${byteEnd}.bin`)
  const eegRes = await fetchCachedBuffer(eegUrl, eegCache, { start: byteStart, end: byteEnd })

  // Deterministic boxcar antialias decimation: 5000 Hz -> 250 Hz (factor = 20, 5000 output samples)
  // Multiplying every raw IEEE_FLOAT_32 value by its BrainVision header resolution (0.1 uV) yields true physical uV.
  const decFactor = Math.round(rawSamplesPerSec / 250)
  if (decFactor * 250 !== rawSamplesPerSec) {
    throw new Error(`Unexpected raw sampling rate ${rawSamplesPerSec} Hz in ${vhdrKey}`)
  }
  const nOut = rawFrameCount / decFactor
  const decSignals: Float64Array[] = DS005620_CHANNELS.map(() => new Float64Array(nOut))
  const carGlobalScalp = new Float64Array(nOut)
  const dv = new DataView(eegRes.buf.buffer, eegRes.buf.byteOffset, eegRes.buf.byteLength)
  const invScalpCount = 1.0 / allScalpIndices.length

  for (let outIdx = 0; outIdx < nOut; outIdx++) {
    const baseFrame = outIdx * decFactor
    for (let c = 0; c < targetIndices.length; c++) {
      const chIdx = targetIndices[c]!
      const resUv = targetResolutions[c]!
      let acc = 0
      for (let d = 0; d < decFactor; d++) {
        const byteOff = (baseFrame + d) * bytesPerSampleFrame + chIdx * 4
        acc += dv.getFloat32(byteOff, true) * resUv
      }
      decSignals[c]![outIdx] = acc / decFactor
    }
    let carAcc = 0
    for (let d = 0; d < decFactor; d++) {
      const frameOff = (baseFrame + d) * bytesPerSampleFrame
      let frameSum = 0
      for (let s = 0; s < allScalpIndices.length; s++) {
        const chIdx = allScalpIndices[s]!
        frameSum += dv.getFloat32(frameOff + chIdx * 4, true) * allScalpResolutions[s]!
      }
      carAcc += frameSum * invScalpCount
    }
    carGlobalScalp[outIdx] = carAcc / decFactor
  }

  // Exact zero-phase FFT bandpass [1, 45] Hz on all 15 unipolar channels and the 62-ch global scalp CAR
  const filtered = decSignals.map((sig) => zeroPhaseBandpass(sig, 250, 1.0, 45.0, 0.5))
  const filteredCarRef = zeroPhaseBandpass(carGlobalScalp, 250, 1.0, 45.0, 0.5)

  // Common-Average-Referenced (62-ch CAR) 12 scalp channels + raw physical peripheral channels (VEOG, HEOG, EMG)
  const filteredCar: Float64Array[] = filtered.map((sig, idx) => {
    if (idx >= 12) return sig
    const out = new Float64Array(nOut)
    for (let t = 0; t < nOut; t++) {
      out[t] = sig[t]! - filteredCarRef[t]!
    }
    return out
  })

  // Mean scalp bandpowers across the 12 scalp channels (indices 0..11) via 4 s Welch segments (1024 samples)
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

  const { corr, varUv2, ridgeApplied, minCholeskyDiag } = computeCovAndCorr(filtered)
  const carRes = computeCovAndCorr(filteredCar)

  return {
    condition: condKey,
    s3_vhdr_url: vhdrUrl,
    s3_eeg_url: eegUrl,
    byte_range: rangeStr,
    vhdr_sha256: vhdrRes.sha256,
    eeg_slice_sha256: eegRes.sha256,
    raw_bytes: eegRes.bytes,
    raw_sr_hz: rawSamplesPerSec,
    decimated_sr_hz: 250,
    epoch_sec: epochDurSec,
    samples_decimated: nOut,
    channel_resolution_uv: targetResolutions[0]!,
    car_scalp_channel_count: allScalpIndices.length,
    ridge_applied: ridgeApplied,
    min_cholesky_diag: minCholeskyDiag,
    ridge_applied_car: carRes.ridgeApplied,
    min_cholesky_diag_car: carRes.minCholeskyDiag,
    bandpower_scalp_mean_uv2: {
      delta_1_4hz: roundTo(deltaMean, 6),
      theta_4_8hz: roundTo(thetaMean, 6),
      alpha_8_13hz: roundTo(alphaMean, 6),
      beta_13_30hz: roundTo(betaMean, 6),
      gamma_30_45hz: roundTo(gammaMean, 6),
      broadband_1_45hz: roundTo(broadMean, 6),
      delta_to_alpha_ratio: roundTo(deltaAlphaRatio, 6),
      log_delta_to_alpha: roundTo(Math.log(deltaAlphaRatio), 6),
    },
    var_uv2: varUv2,
    var_uv2_car: carRes.varUv2,
    corr_15x15: corr,
    corr_15x15_car_ut: packStrictUpperTri(carRes.corr),
  }
}

async function buildDs005620Dataset(commit: boolean): Promise<void> {
  console.log('[ds005620] Extracting 10 consecutive human participants (Awake EC vs Propofol Sedation)...')
  const descRes = await fetchCachedBuffer(
    `${S3_BASE}/ds005620/dataset_description.json`,
    resolve(RAW_ROOT, 'ds005620/dataset_description.json'),
  )
  const partRes = await fetchCachedBuffer(
    `${S3_BASE}/ds005620/participants.tsv`,
    resolve(RAW_ROOT, 'ds005620/participants.tsv'),
  )

  const subjectsOut: {
    readonly subject_id: string
    readonly awake_ec: Ds005620ConditionExtracted
    readonly propofol_sedation: Ds005620ConditionExtracted
  }[] = []

  for (const sub of DS005620_SUBJECTS) {
    console.log(`  [ds005620] ${sub} awake_ec + propofol_sedation...`)
    const awake_ec = await extractDs005620Condition(sub, 'awake_ec', 'task-awake_acq-EC')
    const propofol_sedation = await extractDs005620Condition(
      sub,
      'propofol_sedation',
      'task-sed_acq-rest_run-1',
    )
    console.log(
      `    ${sub}: alpha_uV2 awake=${awake_ec.bandpower_scalp_mean_uv2.alpha_8_13hz.toFixed(2)} -> propofol=${propofol_sedation.bandpower_scalp_mean_uv2.alpha_8_13hz.toFixed(2)}, chol_min=[${awake_ec.min_cholesky_diag.toFixed(4)}, ${propofol_sedation.min_cholesky_diag.toFixed(4)}], car_chol=[${awake_ec.min_cholesky_diag_car.toFixed(4)}, ${propofol_sedation.min_cholesky_diag_car.toFixed(4)}]`,
    )
    subjectsOut.push({ subject_id: sub, awake_ec, propofol_sedation })
  }

  const payload = {
    schema: 'vibe-open-human-eeg-propofol-v2',
    dataset_id: 'ds005620',
    doi: 'doi:10.18112/openneuro.ds005620.v1.0.0',
    license: 'CC0',
    citation:
      'Bajwa, I. J., Nilsen, A. S., Skukies, R., Aamodt, A., Ernst, G., Storm, J. F., & Juel, B. E. (Univ. of Oslo), OpenNeuro ds005620 v1.0.0',
    s3_base_url: `${S3_BASE}/ds005620/`,
    dataset_description_sha256: descRes.sha256,
    participants_tsv_sha256: partRes.sha256,
    selection_protocol:
      'First 10 consecutive non-excluded participants in participants.tsv with all 12 bilateral scalp channels and all 3 peripheral channels (VEOG, HEOG, EMG) present with strictly positive variance in both task-awake_acq-EC and task-sed_acq-rest_run-1 (sub-1036 lacked EMG; sub-1037 excluded=True in participants.tsv; sub-1055 had zero-variance flatline on T7).',
    preprocessing: {
      epoch_window_sec: [20, 40],
      physical_units: 'brainvision_vhdr_resolution_0.1uV_applied_to_all_samples',
      decimation: 'exact_20_sample_boxcar_5000hz_to_250hz',
      filter: 'zero_phase_fft_bandpass_1_45hz_mirror_padded_2s_hann_edge_0.5hz',
      psd_method: 'welch_hann_1024_samples_50pct_overlap',
      car_reference:
        '62_scalp_channel_global_common_average_reference_subtracted_from_12_scalp_channels_keeping_VEOG_HEOG_EMG_raw',
      matrix_note:
        'corr_15x15 is the unipolar symmetric unit-diagonal standardized correlation matrix; corr_15x15_car_ut packs the 105 strict upper-triangular off-diagonal entries of the 62-ch CAR-referenced 15x15 correlation matrix (unit diagonal, symmetric). Channel variances in true uV^2 are preserved in var_uv2 and var_uv2_car.',
    },
    channels: DS005620_CHANNELS,
    scalp_channels: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    hemisphere_left: [0, 1, 2, 3, 4, 5],
    hemisphere_right: [6, 7, 8, 9, 10, 11],
    env_channels: [12, 13, 14],
    subject_count: subjectsOut.length,
    subjects: subjectsOut,
  }

  mkdirSync(OUT_DIR, { recursive: true })
  const outPath = resolve(OUT_DIR, 'ds005620-propofol-cov.json')
  const text = formatCompactJson(payload)
  const kb = Buffer.byteLength(text, 'utf8') / 1024
  if (commit) {
    writeFileSync(outPath, text, 'utf8')
    console.log(`[ds005620] Wrote ${outPath} (${kb.toFixed(1)} KB)`)
  } else {
    console.log(`[ds005620] Dry-run complete (${kb.toFixed(1)} KB; pass --commit to write ${outPath})`)
  }
}

// =================================================================================================
// Cohort 2: OpenNeuro ds002721 (European Data Format .edf + BIDS _events.tsv)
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
  off += numSignals * 16 // labels
  off += numSignals * 80 // transducer
  off += numSignals * 8 // physical dimension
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
  off += numSignals * 80 // prefiltering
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

/** Extract selected EDF channels and deterministically boxcar-decimate 1000 Hz -> 250 Hz. */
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

  // Compute byte offsets of each signal inside a single EDF data record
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

  const gains = targetIndices.map((idx) => (hdr.physMax[idx]! - hdr.physMin[idx]!) / (hdr.digMax[idx]! - hdr.digMin[idx]!))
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
// events.json lists [800:pleasant, 801:energetic, 802:tense, 803:angry, 804:afraid, 805:happy, 806:sad, 807:tender],
// whereas the live 800..807 + 833..841 stream emits the 5 discrete emotions FIRST and 3 dimensional scales SECOND:
// 800=happy, 801=sad, 802=angry, 803=afraid, 804=tender, 805=pleasant, 806=energetic, 807=tense.
// Cross-checked 320/320 (100.00%) exact integer equality against Trial-0 901..909 summary codes across all 40 runs.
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

/**
 * Decode ds002721 BIDS events.tsv using the verified state machine and run the exact Trial-0
 * 833..841 vs 901..909 integer bijection cross-check on every run.
 */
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

    if (i === 0) {
      for (const [qJson, qLive] of DS002721_JSON_TO_LIVE_CODE) {
        trial0Total++
        if (q900.get(qJson) === answers.get(qLive)) {
          trial0Matches++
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
        onset_sec: roundTo(t0, 3),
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

async function buildDs002721Dataset(commit: boolean): Promise<void> {
  console.log('[ds002721] Extracting 10 consecutive human participants (Baseline run1 + Music run2..run5)...')
  const descRes = await fetchCachedBuffer(
    `${S3_BASE}/ds002721/dataset_description.json`,
    resolve(RAW_ROOT, 'ds002721/dataset_description.json'),
  )
  const partRes = await fetchCachedBuffer(
    `${S3_BASE}/ds002721/participants.tsv`,
    resolve(RAW_ROOT, 'ds002721/participants.tsv'),
  )

  const subjectsOut: unknown[] = []
  let totalTrial0Matches = 0
  let totalTrial0Checked = 0

  for (const sub of DS002721_SUBJECTS) {
    console.log(`  [ds002721] ${sub} (run1 baseline + run2..run5 40 trials)...`)

    // 1. Baseline resting run1: matched 120 s window t = 20..140 s (30,000 samples @ 250 Hz)
    const run1Key = `ds002721/${sub}/eeg/${sub}_task-run1_eeg.edf`
    const run1Url = `${S3_BASE}/${run1Key}`
    const run1Res = await fetchCachedBuffer(run1Url, resolve(RAW_ROOT, run1Key))
    const run1Data = extractEdfChannelsDecimated250(run1Res.buf, DS002721_CHANNELS)
    const baseStart = 20 * 250
    const baseLen = 120 * 250
    const baseFiltered = run1Data.signals.map((sig) =>
      zeroPhaseBandpass(sliceFloat64(sig, baseStart, baseLen), 250, 1.0, 45.0, 0.5),
    )
    const baseCov = computeCovAndCorr(baseFiltered)

    // 2. Music listening runs run2..run5 (40 trials): extract 12 s epoch [onset + 1s, onset + 13s]
    const rawTrials: {
      readonly trial: DecodedMusicTrial
      readonly lnAlphaF3: number
      readonly lnAlphaF4: number
      readonly lnBgLeft: number
      readonly lnBgRight: number
    }[] = []
    const runProvenance: {
      readonly run: string
      readonly s3_edf_url: string
      readonly edf_sha256: string
      readonly edf_bytes: number
      readonly s3_events_url: string
      readonly events_sha256: string
    }[] = []

    // Pool run2's 10 x 12 s = 120 s (exact matched 30,000 samples) for broadband music covariance
    const run2Pooled: Float64Array[] = DS002721_CHANNELS.map(() => new Float64Array(10 * 12 * 250))
    let run2PooledEpochs = 0

    for (const run of ['run2', 'run3', 'run4', 'run5'] as const) {
      const edfKey = `ds002721/${sub}/eeg/${sub}_task-${run}_eeg.edf`
      const evKey = `ds002721/${sub}/eeg/${sub}_task-${run}_events.tsv`
      const edfUrl = `${S3_BASE}/${edfKey}`
      const evUrl = `${S3_BASE}/${evKey}`
      const edfRes = await fetchCachedBuffer(edfUrl, resolve(RAW_ROOT, edfKey))
      const evRes = await fetchCachedBuffer(evUrl, resolve(RAW_ROOT, evKey))
      runProvenance.push({
        run,
        s3_edf_url: edfUrl,
        edf_sha256: edfRes.sha256,
        edf_bytes: edfRes.bytes,
        s3_events_url: evUrl,
        events_sha256: evRes.sha256,
      })

      const edfData = extractEdfChannelsDecimated250(edfRes.buf, DS002721_CHANNELS)
      const parsed = parseDs002721Events(evRes.buf.toString('utf8'), run)
      totalTrial0Matches += parsed.trial0Matches
      totalTrial0Checked += parsed.trial0Total

      // Channel indices in DS002721_CHANNELS:
      // 0:F3, 1:F7, 2:C3, 3:T3, 4:P3, 5:O1, 6:F4, 7:F8, 8:C4, 9:T4, 10:P4, 11:O2
      for (const tr of parsed.trials) {
        const epStart = Math.round((tr.onset_sec + 1.0) * 250)
        const epLen = 12 * 250 // 3,000 samples
        if (epStart < 0 || epStart + epLen > edfData.signals[0]!.length) {
          throw new Error(`Trial epoch out of bounds for ${sub} ${run} onset=${tr.onset_sec}`)
        }
        // Apply identical zero-phase [1, 45] Hz mirror-padded bandpass to every trial epoch before Welch PSD
        const f3Ep = zeroPhaseBandpass(sliceFloat64(edfData.signals[0]!, epStart, epLen), 250, 1.0, 45.0, 0.5)
        const f7Ep = zeroPhaseBandpass(sliceFloat64(edfData.signals[1]!, epStart, epLen), 250, 1.0, 45.0, 0.5)
        const t3Ep = zeroPhaseBandpass(sliceFloat64(edfData.signals[3]!, epStart, epLen), 250, 1.0, 45.0, 0.5)
        const f4Ep = zeroPhaseBandpass(sliceFloat64(edfData.signals[6]!, epStart, epLen), 250, 1.0, 45.0, 0.5)
        const f8Ep = zeroPhaseBandpass(sliceFloat64(edfData.signals[7]!, epStart, epLen), 250, 1.0, 45.0, 0.5)
        const t4Ep = zeroPhaseBandpass(sliceFloat64(edfData.signals[9]!, epStart, epLen), 250, 1.0, 45.0, 0.5)

        const f3Bp = welchBandPowers(f3Ep, 250, 512)
        const f7Bp = welchBandPowers(f7Ep, 250, 512)
        const t3Bp = welchBandPowers(t3Ep, 250, 512)
        const f4Bp = welchBandPowers(f4Ep, 250, 512)
        const f8Bp = welchBandPowers(f8Ep, 250, 512)
        const t4Bp = welchBandPowers(t4Ep, 250, 512)

        rawTrials.push({
          trial: tr,
          lnAlphaF3: Math.log(f3Bp.alpha),
          lnAlphaF4: Math.log(f4Bp.alpha),
          lnBgLeft: Math.log(f7Bp.betaGamma + t3Bp.betaGamma),
          lnBgRight: Math.log(f8Bp.betaGamma + t4Bp.betaGamma),
        })

        if (run === 'run2' && run2PooledEpochs < 10) {
          const dstOff = run2PooledEpochs * epLen
          for (let c = 0; c < DS002721_CHANNELS.length; c++) {
            const epFiltered = zeroPhaseBandpass(
              sliceFloat64(edfData.signals[c]!, epStart, epLen),
              250,
              1.0,
              45.0,
              0.5,
            )
            run2Pooled[c]!.set(epFiltered, dstOff)
          }
          run2PooledEpochs++
        }
      }
    }

    if (run2PooledEpochs !== 10) {
      throw new Error(`Expected 10 pooled run2 epochs for ${sub}, got ${run2PooledEpochs}`)
    }
    const musicCov = computeCovAndCorr(run2Pooled)

    // Subject-specific median split (with mean tie-break) into 2x2 valence x arousal cells
    const plsSorted = rawTrials.map((r) => r.trial.pleasant).sort((a, b) => a - b)
    const ensSorted = rawTrials.map((r) => r.trial.energetic).sort((a, b) => a - b)
    const nT = rawTrials.length
    const medP = (plsSorted[Math.floor((nT - 1) / 2)]! + plsSorted[Math.floor(nT / 2)]!) / 2
    const medE = (ensSorted[Math.floor((nT - 1) / 2)]! + ensSorted[Math.floor(nT / 2)]!) / 2
    const meanP = rawTrials.reduce((a, r) => a + r.trial.pleasant, 0) / nT
    const meanE = rawTrials.reduce((a, r) => a + r.trial.energetic, 0) / nT

    const trialRows: (readonly number[])[] = rawTrials.map((r) => {
      const runNum = Number(r.trial.run.replace('run', ''))
      return [
        runNum,
        r.trial.onset_sec,
        r.trial.pleasant,
        r.trial.energetic,
        r.trial.tense,
        r.trial.angry,
        r.trial.afraid,
        r.trial.happy,
        r.trial.sad,
        r.trial.tender,
        roundTo(r.lnAlphaF3, 6),
        roundTo(r.lnAlphaF4, 6),
        roundTo(r.lnBgLeft, 6),
        roundTo(r.lnBgRight, 6),
      ]
    })

    const cellCounts = { pH: 0, pL: 0, nH: 0, nL: 0 }
    for (const tr of trialRows) {
      const pl = tr[2]!
      const en = tr[3]!
      const posV = pl > medP || (pl === medP && pl >= meanP)
      const hiA = en > medE || (en === medE && en >= meanE)
      const cell: 'pH' | 'pL' | 'nH' | 'nL' = posV ? (hiA ? 'pH' : 'pL') : hiA ? 'nH' : 'nL'
      cellCounts[cell]++
    }
    const valid2x2 =
      cellCounts.pH > 0 && cellCounts.pL > 0 && cellCounts.nH > 0 && cellCounts.nL > 0
    console.log(
      `    ${sub}: trials=${trialRows.length} cells=[+H:${cellCounts.pH},+L:${cellCounts.pL},-H:${cellCounts.nH},-L:${cellCounts.nL}] valid_2x2=${valid2x2}`,
    )

    subjectsOut.push({
      subject_id: sub,
      baseline_run1: {
        s3_edf_url: run1Url,
        edf_sha256: run1Res.sha256,
        edf_bytes: run1Res.bytes,
        window_sec: [20, 140],
        samples_decimated: baseLen,
        ridge_applied: baseCov.ridgeApplied,
        min_cholesky_diag: baseCov.minCholeskyDiag,
        var_uv2: baseCov.varUv2,
        corr_12x12: baseCov.corr,
      },
      music_listening_run2_pooled: {
        epochs_pooled: run2PooledEpochs,
        samples_decimated: run2PooledEpochs * 12 * 250,
        ridge_applied: musicCov.ridgeApplied,
        min_cholesky_diag: musicCov.minCholeskyDiag,
        var_uv2: musicCov.varUv2,
        corr_12x12: musicCov.corr,
      },
      music_runs_provenance: runProvenance,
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
    })
  }

  if (totalTrial0Checked !== 320 || totalTrial0Matches !== 320) {
    throw new Error(
      `Trial-0 833..841 vs 901..909 bijection failed: ${totalTrial0Matches}/${totalTrial0Checked} (expected 320/320)`,
    )
  }
  console.log(`[ds002721] Verified Trial-0 833..841 vs 901..909 trigger bijection: ${totalTrial0Matches}/${totalTrial0Checked} (100.00%)`)

  const payload = {
    schema: 'vibe-open-human-eeg-affective-v2',
    dataset_id: 'ds002721',
    doi: 'doi:10.18112/openneuro.ds002721.v1.0.1',
    license: 'CC0 (dataset_description.json) / CC-BY-4.0 (README Section 3; full attribution preserved)',
    citation:
      'Daly, I., Nicolaou, N., Williams, D., Hwang, F., Kirke, A., Miranda, E., & Nasuto, S. J. (Univ. of Reading), OpenNeuro ds002721 v1.0.1',
    s3_base_url: `${S3_BASE}/ds002721/`,
    dataset_description_sha256: descRes.sha256,
    participants_tsv_sha256: partRes.sha256,
    trial0_cross_check_matches: totalTrial0Matches,
    trial0_cross_check_total: totalTrial0Checked,
    selection_protocol:
      'First 10 consecutive participants (sub-01 through sub-10) from participants.tsv with zero exclusions, baseline run1 plus all 4 music runs (run2 through run5, 40 trials per participant).',
    preprocessing: {
      decimation: 'exact_4_sample_boxcar_1000hz_to_250hz',
      trial_epoch_window_sec: [1.0, 13.0],
      trial_bandpass_filter: 'zero_phase_fft_bandpass_1_45hz_mirror_padded_2s_hann_edge_0.5hz',
      psd_method: 'welch_hann_512_samples_50pct_overlap_on_bandpassed_1_45hz_epochs',
      alpha_band_hz: [8, 13],
      beta_gamma_band_hz: [14, 45],
      broadband_cov_filter: 'zero_phase_fft_bandpass_1_45hz_mirror_padded_2s_hann_edge_0.5hz',
      rating_decoding:
        'Upstream OpenNeuro ds002721 events.json lists [800:pleasant..807:tender], whereas live events.tsv emits the 5 discrete emotions first and 3 dimensional scales second (800=happy, 801=sad, 802=angry, 803=afraid, 804=tender, 805=pleasant, 806=energetic, 807=tense), proved 320/320 (100%) exact against Trial-0 901..909 summary codes across all 40 runs.',
      quadrant_split:
        'Per-subject median split with mean tie-break into pH (+V/HA), pL (+V/LA), nH (-V/HA), nL (-V/LA); subjects with an empty discrete quadrant carry valid_2x2=false while all 10/10 subjects enter continuous within-subject bivariate OLS.',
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
      ],
    },
    channels: DS002721_CHANNELS,
    hemisphere_left: [0, 1, 2, 3, 4, 5],
    hemisphere_right: [6, 7, 8, 9, 10, 11],
    subject_count: subjectsOut.length,
    subjects: subjectsOut,
  }

  mkdirSync(OUT_DIR, { recursive: true })
  const outPath = resolve(OUT_DIR, 'ds002721-affective-valence.json')
  const text = formatCompactJson(payload)
  const kb = Buffer.byteLength(text, 'utf8') / 1024
  if (commit) {
    writeFileSync(outPath, text, 'utf8')
    console.log(`[ds002721] Wrote ${outPath} (${kb.toFixed(1)} KB)`)
  } else {
    console.log(`[ds002721] Dry-run complete (${kb.toFixed(1)} KB; pass --commit to write ${outPath})`)
  }
}

/** Compact JSON serializer that keeps numeric arrays and trial rows on single lines for size < 120 KB. */
function formatCompactJson(value: unknown, indent = 0): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value)
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    // Keep arrays of primitives or small flat trial objects compact on one line
    const allPrimitives = value.every((v) => v === null || typeof v !== 'object')
    if (allPrimitives) {
      return `[${value.map((v) => JSON.stringify(v)).join(',')}]`
    }
    const pad = ' '.repeat(indent + 2)
    const closePad = ' '.repeat(indent)
    const items = value.map((v) => {
      if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        const vals = Object.values(v as Record<string, unknown>)
        const flatObj = vals.every((x) => x === null || typeof x !== 'object')
        if (flatObj && 'faa' in (v as Record<string, unknown>)) {
          return `${pad}${JSON.stringify(v)}`
        }
      }
      return `${pad}${formatCompactJson(v, indent + 2)}`
    })
    return `[\n${items.join(',\n')}\n${closePad}]`
  }
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) return '{}'
  const pad = ' '.repeat(indent + 2)
  const closePad = ' '.repeat(indent)
  const lines = entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${formatCompactJson(v, indent + 2)}`)
  return `{\n${lines.join(',\n')}\n${closePad}}`
}

async function main(): Promise<void> {
  const commit = process.argv.includes('--commit')
  const t0 = performance.now()
  await buildDs005620Dataset(commit)
  await buildDs002721Dataset(commit)
  const sec = (performance.now() - t0) / 1000
  console.log(`Done extracting real OpenNeuro ds005620 + ds002721 human EEG datasets in ${sec.toFixed(1)} s (commit=${commit}).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
