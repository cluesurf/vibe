// =================================================================================================
// DETERMINISTIC WITHIN-SUBJECT HUMAN SLEEP-STAGE EEG EXTRACTOR
// (PhysioNet Sleep-EDF Database Expanded v1.0.0, sleep-cassette, ODC-By 1.0)
// =================================================================================================
//
// Zero external package dependencies (Node built-ins only), strictly deterministic (zero PRNG),
// zero working-directory dependence (resolves paths via import.meta.url).
//
// Streams official SHA256SUMS.txt, complete ~4.6 KB EDF+ hypnogram files (verified against
// official SHA256SUMS.txt), and bounded HTTP Range slices (EDF header + up to 5 clean
// non-overlapping 60 s epochs per sleep stage) from PhysioNet Sleep-EDF Expanded v1.0.0 into
// gitignored `tmp/eeg-raw-sleep/`, producing one compact (< 160 KB), SHA-256-provenanced JSON
// dataset:
//   `note/data/eeg/sleep-edfx-within-subject.json`
//
// For the first N = 12 distinct Night-1 `sleep-cassette` subjects (`SC4xx1`) having clean
// contiguous >= 90 s runs of Wake (W), Deep NREM Slow-Wave Sleep (N3/N4), and REM (R) passing
// uniform condition-blind physical sensor QC:
//   - Decodes native 100 Hz `EEG Fpz-Cz`, `EEG Pz-Oz`, `EOG horizontal`, and 1 Hz `EMG submental`
//   - Aggregates up to K = 5 clean non-overlapping 60 s epochs per state per subject to eliminate
//     single-window ocular/motion outliers while keeping all selection strictly condition-blind
//   - Computes Welch PSD bandpowers (delta 0.5-4, theta 4-8, alpha 8-13, sigma 12-16, beta 13-30,
//     gamma 30-45 Hz), log-log spectral slope (2-30 Hz), and normalized spectral entropy H_spec
//   - Computes 7 x 8 s (56 s) block-averaged binary LZ76 complexity on Fpz-Cz, Pz-Oz, and joint
//     2-channel interleaved EEG plus normalized order-3 Bandt-Pompe permutation entropy
//   - Computes strictly SPD (zero-ridge Cholesky verified) 6x6 multi-band cortical analytic
//     envelope correlation matrices using mirror/reflect padded Hilbert envelopes (`corr_6x6_ut`)
//     and 4x4 1 Hz scalp-plus-peripheral RMS correlation matrices (`corr_4x4_periph_ut`)
//   - Computes two zero-PRNG raw-waveform surrogates directly on the exact 6,000-sample 100 Hz
//     time series:
//     (1) time-reversed + half-epoch shifted channel-decoupled surrogate
//     (2) exact length-6000 Bluestein chirp-z DFT 5-prime quadratic-Weyl equidistributed
//         Fourier-angle surrogate (zero padding, zero truncation) with fail-closed < 1e-11
//         relative variance and per-bin power-spectrum |X(f)|^2 preservation self-checks
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/extract-sleep-eeg.ts [--commit]
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(SCRIPT_PATH), '..')
const RAW_ROOT = resolve(REPO_ROOT, 'tmp/eeg-raw-sleep')
const OUT_DIR = resolve(REPO_ROOT, 'note/data/eeg')
const OUT_PATH = resolve(OUT_DIR, 'sleep-edfx-within-subject.json')

const PHYSIONET_BASE = 'https://physionet.org/files/sleep-edfx/1.0.0'
const USER_AGENT = 'Mozilla/5.0 (compatible; ClueSurfVibeExtractor/1.0)'
const TARGET_SUBJECT_COUNT = 12
const TARGET_EPOCHS_PER_STATE = 5
const MAX_OUTPUT_BYTES = 160 * 1024

// Ordered Night-1 sleep-cassette candidate pool (SC4001 through SC4191) to guarantee N = 12 clean
// 3-state subjects with every exclusion transparently logged.
const CANDIDATE_PREFIXES = [
  'SC4001',
  'SC4011',
  'SC4021',
  'SC4031',
  'SC4041',
  'SC4051',
  'SC4061',
  'SC4071',
  'SC4081',
  'SC4091',
  'SC4101',
  'SC4111',
  'SC4121',
  'SC4131',
  'SC4141',
  'SC4151',
  'SC4161',
  'SC4171',
  'SC4181',
  'SC4191',
] as const

const EEG_SR_HZ = 100
const EPOCH_SEC = 60
const LZC_BLOCK_SAMPLES = 800 // 8 s at 100 Hz, 7 x 8 s = 56 s = 93.3% of 60 s epoch
const LZC_BLOCK_COUNT = 7

// Deterministic rationally independent quadratic-Weyl multipliers (square roots of distinct primes)
// for 5-ensemble exact length-6000 Fourier-angle surrogates (zero PRNG).
const WEYL_PRIMES_CH0 = [2, 3, 5, 7, 11] as const
const WEYL_PRIMES_CH1 = [13, 17, 19, 23, 29] as const
const WEYL_LINEAR_PRIMES_CH0 = [31, 37, 41, 43, 47] as const
const WEYL_LINEAR_PRIMES_CH1 = [53, 59, 61, 67, 71] as const

// =================================================================================================
// Caching HTTP Fetcher, SHA-256 Digest & Rounding Helpers
// =================================================================================================

function sha256Hex(buf: Buffer | Uint8Array | string): string {
  return createHash('sha256').update(buf).digest('hex')
}

function roundTo(val: number, decimals: number): number {
  if (!Number.isFinite(val)) {
    throw new Error(`Non-finite numeric value encountered during rounding: ${val}`)
  }
  const f = Math.pow(10, decimals)
  const r = Math.round(val * f) / f
  return Object.is(r, -0) ? 0 : r
}

async function politeDelay(ms: number): Promise<void> {
  await new Promise((r) => setTimeout(r, ms))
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
  const headers: Record<string, string> = {
    'User-Agent': USER_AGENT,
  }
  if (byteRange) {
    headers['Range'] = `bytes=${byteRange.start}-${byteRange.end}`
  }
  let lastErr: unknown = null
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      await politeDelay(90)
      const res = await fetch(url, { headers, redirect: 'follow' })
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
      if (attempt < 4) {
        await politeDelay(attempt * 1500)
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
}

function packStrictUpperTri(mat: readonly (readonly number[])[], decimals = 6): number[] {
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
// EDF & EDF+ TAL Hypnogram Parsers
// =================================================================================================

interface EdfHeader {
  readonly patientId: string
  readonly headerBytes: number
  readonly numRecords: number
  readonly recDurSec: number
  readonly ns: number
  readonly labels: readonly string[]
  readonly physMin: readonly number[]
  readonly physMax: readonly number[]
  readonly digMin: readonly number[]
  readonly digMax: readonly number[]
  readonly nSamp: readonly number[]
  readonly recBytes: number
  readonly chByteOffset: readonly number[]
}

function parseEdfHeader(buf: Buffer): EdfHeader {
  const ascii = (s: number, l: number) => buf.subarray(s, s + l).toString('latin1').trim()
  const patientId = ascii(8, 80)
  const headerBytes = parseInt(ascii(184, 8), 10)
  const numRecords = parseInt(ascii(236, 8), 10)
  const recDurSec = parseFloat(ascii(244, 8))
  const ns = parseInt(ascii(252, 4), 10)
  if (!Number.isFinite(headerBytes) || buf.length < headerBytes) {
    throw new Error(`EDF header truncated: got ${buf.length}, need ${headerBytes}`)
  }
  const labels: string[] = []
  const physMin: number[] = []
  const physMax: number[] = []
  const digMin: number[] = []
  const digMax: number[] = []
  const nSamp: number[] = []
  let off = 256
  for (let i = 0; i < ns; i++) labels.push(ascii(off + i * 16, 16))
  off += ns * 16 + ns * 80 + ns * 8
  for (let i = 0; i < ns; i++) physMin.push(parseFloat(ascii(off + i * 8, 8)))
  off += ns * 8
  for (let i = 0; i < ns; i++) physMax.push(parseFloat(ascii(off + i * 8, 8)))
  off += ns * 8
  for (let i = 0; i < ns; i++) digMin.push(parseInt(ascii(off + i * 8, 8), 10))
  off += ns * 8
  for (let i = 0; i < ns; i++) digMax.push(parseInt(ascii(off + i * 8, 8), 10))
  off += ns * 8 + ns * 80
  for (let i = 0; i < ns; i++) nSamp.push(parseInt(ascii(off + i * 8, 8), 10))

  const chByteOffset: number[] = []
  let recBytes = 0
  for (let i = 0; i < ns; i++) {
    chByteOffset.push(recBytes)
    recBytes += nSamp[i]! * 2
  }
  return {
    patientId,
    headerBytes,
    numRecords,
    recDurSec,
    ns,
    labels,
    physMin,
    physMax,
    digMin,
    digMax,
    nSamp,
    recBytes,
    chByteOffset,
  }
}

type CanonicalStage = 'W' | 'N1' | 'N2' | 'N3' | 'R' | 'OTHER'

interface HypnogramEvent {
  readonly onsetSec: number
  readonly durationSec: number
  readonly rawLabel: string
  readonly stage: CanonicalStage
}

function mapSleepStage(rawLabel: string): CanonicalStage {
  const s = rawLabel.trim()
  if (s === 'Sleep stage W') return 'W'
  if (s === 'Sleep stage 1') return 'N1'
  if (s === 'Sleep stage 2') return 'N2'
  if (s === 'Sleep stage 3' || s === 'Sleep stage 4') return 'N3'
  if (s === 'Sleep stage R') return 'R'
  return 'OTHER'
}

function parseHypnogramEdfPlus(buf: Buffer): readonly HypnogramEvent[] {
  const hdr = parseEdfHeader(buf)
  const rawBytes = buf.subarray(hdr.headerBytes)
  const text = rawBytes.toString('latin1')
  const events: HypnogramEvent[] = []

  // EDF+ TAL format: +onset[\x15duration]\x14annotation[\x14...]\x14\x00
  const re = /([+-]\d+(?:\.\d+)?)\x15(\d+(?:\.\d+)?)\x14([^\x14\x00]+)\x14/g
  let m: RegExpExecArray | null = re.exec(text)
  while (m !== null) {
    const onsetSec = parseFloat(m[1]!)
    const durationSec = parseFloat(m[2]!)
    const rawLabel = m[3]!.trim()
    if (Number.isFinite(onsetSec) && Number.isFinite(durationSec) && durationSec > 0) {
      events.push({
        onsetSec,
        durationSec,
        rawLabel,
        stage: mapSleepStage(rawLabel),
      })
    }
    m = re.exec(text)
  }
  events.sort((a, b) => a.onsetSec - b.onsetSec)
  return events
}

interface StageRun {
  readonly stage: CanonicalStage
  readonly startSec: number
  readonly endSec: number
  readonly durationSec: number
}

function coalesceStageRuns(
  events: readonly HypnogramEvent[],
  recordingDurationSec: number,
): readonly StageRun[] {
  const runs: StageRun[] = []
  for (const ev of events) {
    const s = Math.max(0, ev.onsetSec)
    const e = Math.min(recordingDurationSec, ev.onsetSec + ev.durationSec)
    if (e <= s) continue
    const prev = runs[runs.length - 1]
    if (prev && prev.stage === ev.stage && Math.abs(prev.endSec - s) < 1e-6) {
      runs[runs.length - 1] = {
        stage: prev.stage,
        startSec: prev.startSec,
        endSec: e,
        durationSec: e - prev.startSec,
      }
    } else {
      runs.push({
        stage: ev.stage,
        startSec: s,
        endSec: e,
        durationSec: e - s,
      })
    }
  }
  return runs
}

function decodeEdfChannelPhysical(
  dataBuf: Buffer,
  hdr: EdfHeader,
  chIdx: number,
  nRec: number,
): { readonly samples: Float64Array; readonly railFraction: number } {
  const nSampCh = hdr.nSamp[chIdx]!
  const chOff = hdr.chByteOffset[chIdx]!
  const digMin = hdr.digMin[chIdx]!
  const digMax = hdr.digMax[chIdx]!
  const physMin = hdr.physMin[chIdx]!
  const physMax = hdr.physMax[chIdx]!
  const gain = (physMax - physMin) / (digMax - digMin)
  const offset = physMin - gain * digMin
  const total = nRec * nSampCh
  const out = new Float64Array(total)
  let railed = 0
  let di = 0
  for (let r = 0; r < nRec; r++) {
    const rb = r * hdr.recBytes + chOff
    for (let s = 0; s < nSampCh; s++) {
      const dig = dataBuf.readInt16LE(rb + s * 2)
      if (dig <= digMin || dig >= digMax) railed++
      out[di++] = dig * gain + offset
    }
  }
  return { samples: out, railFraction: total > 0 ? railed / total : 1.0 }
}

// =================================================================================================
// Deterministic Signal Processing: Radix-2 FFT, Exact Bluestein DFT, Mirror-Padded Hilbert,
// Welch PSD, LZ76 & Bandt-Pompe Permutation Entropy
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

// Precomputed Bluestein chirp-z plan for exact arbitrary-length DFT (zero padding, zero truncation)
interface BluesteinPlan {
  readonly n: number
  readonly m: number
  readonly chirpRe: Float64Array
  readonly chirpIm: Float64Array
  readonly bFftRe: Float64Array
  readonly bFftIm: Float64Array
}

const bluesteinPlanCache = new Map<number, BluesteinPlan>()

function getBluesteinPlan(n: number): BluesteinPlan {
  const cached = bluesteinPlanCache.get(n)
  if (cached) return cached
  const m = nextPow2(2 * n - 1)
  const chirpRe = new Float64Array(n)
  const chirpIm = new Float64Array(n)
  const bRe = new Float64Array(m)
  const bIm = new Float64Array(m)
  const twoN = 2 * n
  for (let k = 0; k < n; k++) {
    const sqMod = (k * k) % twoN
    const ang = (Math.PI * sqMod) / n
    const c = Math.cos(ang)
    const s = Math.sin(ang)
    // chirp[k] = exp(-i * pi * k^2 / n)
    chirpRe[k] = c
    chirpIm[k] = -s
    // b[k] = exp(+i * pi * k^2 / n) = conj(chirp[k])
    bRe[k] = c
    bIm[k] = s
    if (k > 0) {
      bRe[m - k] = c
      bIm[m - k] = s
    }
  }
  fftRadix2(bRe, bIm, false)
  const plan: BluesteinPlan = {
    n,
    m,
    chirpRe,
    chirpIm,
    bFftRe: bRe,
    bFftIm: bIm,
  }
  bluesteinPlanCache.set(n, plan)
  return plan
}

// Exact length-N forward DFT via Bluestein chirp-z convolution (zero truncation, machine precision).
function dftExactForward(
  inRe: Float64Array,
  inIm: Float64Array,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const n = inRe.length
  const plan = getBluesteinPlan(n)
  const m = plan.m
  const aRe = new Float64Array(m)
  const aIm = new Float64Array(m)
  for (let k = 0; k < n; k++) {
    const xr = inRe[k]!
    const xi = inIm[k]!
    const cr = plan.chirpRe[k]!
    const ci = plan.chirpIm[k]!
    aRe[k] = xr * cr - xi * ci
    aIm[k] = xr * ci + xi * cr
  }
  fftRadix2(aRe, aIm, false)
  for (let k = 0; k < m; k++) {
    const ar = aRe[k]!
    const ai = aIm[k]!
    const br = plan.bFftRe[k]!
    const bi = plan.bFftIm[k]!
    aRe[k] = ar * br - ai * bi
    aIm[k] = ar * bi + ai * br
  }
  fftRadix2(aRe, aIm, true)
  const outRe = new Float64Array(n)
  const outIm = new Float64Array(n)
  for (let k = 0; k < n; k++) {
    const vr = aRe[k]!
    const vi = aIm[k]!
    const cr = plan.chirpRe[k]!
    const ci = plan.chirpIm[k]!
    outRe[k] = vr * cr - vi * ci
    outIm[k] = vr * ci + vi * cr
  }
  return { re: outRe, im: outIm }
}

// Exact length-N inverse DFT via conjugation identity: IDFT(X) = (1/N) * conj(DFT(conj(X))).
function dftExactInverse(
  inRe: Float64Array,
  inIm: Float64Array,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const n = inRe.length
  const conjIm = new Float64Array(n)
  for (let k = 0; k < n; k++) conjIm[k] = -inIm[k]!
  const fwd = dftExactForward(inRe, conjIm)
  const invN = 1.0 / n
  const outRe = new Float64Array(n)
  const outIm = new Float64Array(n)
  for (let k = 0; k < n; k++) {
    outRe[k] = fwd.re[k]! * invN
    outIm[k] = -fwd.im[k]! * invN
  }
  return { re: outRe, im: outIm }
}

function symmetricFftBandpass(
  x: Float64Array,
  srHz: number,
  lowHz: number,
  highHz: number,
  edgeHz = 0.5,
): Float64Array {
  const n = x.length
  const pad = Math.min(Math.max(0, n - 2), Math.round(srHz * 2))
  const total = n + 2 * pad
  const nfft = nextPow2(total)
  const re = new Float64Array(nfft)
  const im = new Float64Array(nfft)

  let mean = 0
  for (let i = 0; i < n; i++) mean += x[i]!
  mean /= n

  for (let i = 0; i < pad; i++) re[i] = x[pad - i]! - mean
  for (let i = 0; i < n; i++) re[pad + i] = x[i]! - mean
  for (let i = 0; i < pad; i++) re[pad + n + i] = x[n - 2 - i]! - mean

  fftRadix2(re, im, false)

  const df = srHz / nfft
  const half = nfft >> 1
  const lo0 = Math.max(0, lowHz - 0.5 * edgeHz)
  const lo1 = lowHz + 0.5 * edgeHz
  const hi0 = highHz - 0.5 * edgeHz
  const hi1 = highHz + 0.5 * edgeHz

  for (let k = 0; k < nfft; k++) {
    const bin = k <= half ? k : nfft - k
    const f = bin * df
    let g = 1.0
    if (f < lo0) {
      g = 0.0
    } else if (f < lo1) {
      g = 0.5 * (1.0 - Math.cos((Math.PI * (f - lo0)) / (lo1 - lo0)))
    } else if (f > hi1) {
      g = 0.0
    } else if (f > hi0) {
      g = 0.5 * (1.0 + Math.cos((Math.PI * (f - hi0)) / (hi1 - hi0)))
    }
    re[k] = re[k]! * g
    im[k] = im[k]! * g
  }

  fftRadix2(re, im, true)
  return re.slice(pad, pad + n)
}

// Mirror/reflect padded analytic signal amplitude envelope |H(x_band)(t)| (eliminates zero-pad
// boundary ringing on finite 60 s epochs).
function analyticBandEnvelope(
  x: Float64Array,
  srHz: number,
  lowHz: number,
  highHz: number,
  edgeHz = 0.5,
): Float64Array {
  const bp = symmetricFftBandpass(x, srHz, lowHz, highHz, edgeHz)
  const n = bp.length
  const pad = Math.min(Math.max(0, n - 2), Math.round(srHz * 2))
  const total = n + 2 * pad
  const nfft = nextPow2(total)
  const re = new Float64Array(nfft)
  const im = new Float64Array(nfft)

  // Mirror-reflect both boundaries symmetrically, then smoothly cosine-taper wings to zero
  for (let i = 0; i < pad; i++) {
    const wLeft = 0.5 * (1.0 - Math.cos((Math.PI * i) / pad))
    re[i] = bp[pad - i]! * wLeft
  }
  for (let i = 0; i < n; i++) re[pad + i] = bp[i]!
  for (let i = 0; i < pad; i++) {
    const wRight = 0.5 * (1.0 + Math.cos((Math.PI * i) / pad))
    re[pad + n + i] = bp[n - 2 - i]! * wRight
  }

  fftRadix2(re, im, false)
  const half = nfft >> 1
  for (let k = 1; k < half; k++) {
    re[k] = re[k]! * 2.0
    im[k] = im[k]! * 2.0
  }
  for (let k = half + 1; k < nfft; k++) {
    re[k] = 0.0
    im[k] = 0.0
  }
  fftRadix2(re, im, true)

  const env = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    env[i] = Math.hypot(re[pad + i]!, im[pad + i]!)
  }
  return env
}

// Exact length-N deterministic zero-PRNG Fourier-angle surrogate via Bluestein chirp-z DFT.
// Zero padding and zero truncation: preserves exact variance and exact per-bin |X(f)|^2 to < 1e-11
// (fail-closed self-checked on every call).
function fourierAngleSurrogateExact(
  x: Float64Array,
  quadPrime: number,
  linPrime: number,
): { readonly signal: Float64Array; readonly maxPsdRelErr: number; readonly varRelErr: number } {
  const n = x.length
  const centered = new Float64Array(n)
  const zeroIm = new Float64Array(n)
  let mean = 0
  for (let i = 0; i < n; i++) mean += x[i]!
  mean /= n
  let origVar = 0
  for (let i = 0; i < n; i++) {
    const v = x[i]! - mean
    centered[i] = v
    origVar += v * v
  }
  origVar /= n

  const spec = dftExactForward(centered, zeroIm)
  const origPow = new Float64Array(n)
  let maxBinPow = 0
  for (let k = 0; k < n; k++) {
    const p = spec.re[k]! * spec.re[k]! + spec.im[k]! * spec.im[k]!
    origPow[k] = p
    if (p > maxBinPow) maxBinPow = p
  }

  const surrRe = new Float64Array(n)
  const surrIm = new Float64Array(n)
  surrRe[0] = 0
  surrIm[0] = 0
  const half = n >> 1
  if ((n & 1) === 0) {
    surrRe[half] = spec.re[half]!
    surrIm[half] = 0
  }

  const alpha = Math.sqrt(quadPrime)
  const beta = Math.sqrt(linPrime)
  const upper = (n & 1) === 0 ? half : half + 1
  for (let k = 1; k < upper; k++) {
    const mag = Math.hypot(spec.re[k]!, spec.im[k]!)
    const raw = 0.5 * k * (k + 1) * alpha + k * beta
    const frac = raw - Math.floor(raw)
    const theta = 2.0 * Math.PI * frac
    const nr = mag * Math.cos(theta)
    const ni = mag * Math.sin(theta)
    surrRe[k] = nr
    surrIm[k] = ni
    surrRe[n - k] = nr
    surrIm[n - k] = -ni
  }

  const inv = dftExactInverse(surrRe, surrIm)
  let maxImag = 0
  let surrVar = 0
  const out = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const reVal = inv.re[i]!
    const imAbs = Math.abs(inv.im[i]!)
    if (imAbs > maxImag) maxImag = imAbs
    out[i] = reVal
    surrVar += reVal * reVal
  }
  surrVar /= n
  if (maxImag > 1e-8) {
    throw new Error(`Exact Fourier surrogate imaginary residual too large: ${maxImag}`)
  }

  const varRelErr = Math.abs(surrVar - origVar) / Math.max(origVar, 1e-18)
  const checkSpec = dftExactForward(out, zeroIm)
  let maxPsdErr = 0
  for (let k = 0; k < n; k++) {
    const p = checkSpec.re[k]! * checkSpec.re[k]! + checkSpec.im[k]! * checkSpec.im[k]!
    const err = Math.abs(p - origPow[k]!) / Math.max(maxBinPow, 1e-18)
    if (err > maxPsdErr) maxPsdErr = err
  }
  if (varRelErr >= 1e-11 || maxPsdErr >= 1e-11) {
    throw new Error(
      `Exact length-${n} Fourier surrogate failed preservation check: varRelErr=${varRelErr}, maxPsdRelErr=${maxPsdErr}`,
    )
  }

  return { signal: out, maxPsdRelErr: maxPsdErr, varRelErr }
}

interface WelchChannelSummary {
  readonly delta_05_4hz: number
  readonly theta_4_8hz: number
  readonly alpha_8_13hz: number
  readonly sigma_12_16hz: number
  readonly beta_13_30hz: number
  readonly gamma_30_45hz: number
  readonly broadband_05_45hz: number
  readonly delta_to_beta_ratio: number
  readonly theta_to_delta_ratio: number
  readonly spectral_slope_2_30hz: number
  readonly h_spec_norm: number
}

function welchPsdAndMetrics(x: Float64Array, srHz: number, nfft = 256): WelchChannelSummary {
  const step = nfft >> 1
  const win = new Float64Array(nfft)
  let winPow = 0
  for (let i = 0; i < nfft; i++) {
    const w = 0.5 * (1.0 - Math.cos((2.0 * Math.PI * i) / (nfft - 1)))
    win[i] = w
    winPow += w * w
  }
  const half = nfft >> 1
  const psd = new Float64Array(half + 1)
  let nSeg = 0
  for (let start = 0; start + nfft <= x.length; start += step) {
    let mean = 0
    for (let i = 0; i < nfft; i++) mean += x[start + i]!
    mean /= nfft
    const re = new Float64Array(nfft)
    const im = new Float64Array(nfft)
    for (let i = 0; i < nfft; i++) re[i] = (x[start + i]! - mean) * win[i]!
    fftRadix2(re, im, false)
    const scale = 1.0 / (srHz * winPow)
    for (let k = 0; k <= half; k++) {
      const m2 = re[k]! * re[k]! + im[k]! * im[k]!
      const mult = k === 0 || k === half ? 1.0 : 2.0
      psd[k] = psd[k]! + m2 * scale * mult
    }
    nSeg++
  }
  if (nSeg > 0) {
    for (let k = 0; k <= half; k++) psd[k] = psd[k]! / nSeg
  }

  const df = srHz / nfft
  const integrate = (f0: number, f1: number, includeTop: boolean): number => {
    let s = 0
    for (let k = 0; k <= half; k++) {
      const f = k * df
      if (f >= f0 && (includeTop ? f <= f1 : f < f1)) s += psd[k]! * df
    }
    return s
  }

  let specTot = 0
  let nBins = 0
  for (let k = 0; k <= half; k++) {
    const f = k * df
    if (f >= 0.5 && f <= 45.0) {
      specTot += psd[k]!
      nBins++
    }
  }
  let hSpec = 0
  if (specTot > 1e-18 && nBins > 1) {
    for (let k = 0; k <= half; k++) {
      const f = k * df
      if (f >= 0.5 && f <= 45.0) {
        const p = psd[k]! / specTot
        if (p > 1e-18) hSpec -= p * Math.log(p)
      }
    }
    hSpec /= Math.log(nBins)
  }

  // Log-log OLS spectral slope across [2, 30] Hz (aperiodic 1/f exponent)
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  let mPts = 0
  for (let k = 0; k <= half; k++) {
    const f = k * df
    if (f >= 2.0 && f <= 30.0 && psd[k]! > 1e-18) {
      const lx = Math.log(f)
      const ly = Math.log(psd[k]!)
      sx += lx
      sy += ly
      sxx += lx * lx
      sxy += lx * ly
      mPts++
    }
  }
  const denom = mPts * sxx - sx * sx
  const slope = mPts >= 3 && Math.abs(denom) > 1e-15 ? (mPts * sxy - sx * sy) / denom : 0

  const delta = integrate(0.5, 4.0, false)
  const theta = integrate(4.0, 8.0, false)
  const alpha = integrate(8.0, 13.0, false)
  const sigma = integrate(12.0, 16.0, false)
  const beta = integrate(13.0, 30.0, false)
  const gamma = integrate(30.0, 45.0, true)
  const broadband = integrate(0.5, 45.0, true)

  return {
    delta_05_4hz: delta,
    theta_4_8hz: theta,
    alpha_8_13hz: alpha,
    sigma_12_16hz: sigma,
    beta_13_30hz: beta,
    gamma_30_45hz: gamma,
    broadband_05_45hz: broadband,
    delta_to_beta_ratio: delta / Math.max(beta, 1e-9),
    theta_to_delta_ratio: theta / Math.max(delta, 1e-9),
    spectral_slope_2_30hz: slope,
    h_spec_norm: hSpec,
  }
}

function lz76FromBits(bits: Uint8Array): number {
  const n = bits.length
  if (n < 8) return 0
  let c = 1
  let l = 1
  let i = 0
  let k = 1
  let kMax = 1
  while (true) {
    if (bits[i + k - 1] === bits[l + k - 1]) {
      k++
      if (l + k > n) {
        c++
        break
      }
    } else {
      if (k > kMax) kMax = k
      i++
      if (i === l) {
        c++
        l += kMax
        if (l + 1 > n) break
        i = 0
        k = 1
        kMax = 1
      } else {
        k = 1
      }
    }
  }
  return c / (n / Math.log2(n))
}

function binarizeMedian(block: Float64Array): Uint8Array {
  const n = block.length
  const sorted = Array.from(block).sort((a, b) => a - b)
  const med = sorted[n >> 1]!
  const bits = new Uint8Array(n)
  for (let i = 0; i < n; i++) bits[i] = block[i]! >= med ? 1 : 0
  return bits
}

function lzcBlockAveraged1Ch(x: Float64Array): number {
  let acc = 0
  for (let b = 0; b < LZC_BLOCK_COUNT; b++) {
    const sub = x.subarray(b * LZC_BLOCK_SAMPLES, (b + 1) * LZC_BLOCK_SAMPLES)
    acc += lz76FromBits(binarizeMedian(sub))
  }
  return acc / LZC_BLOCK_COUNT
}

function lzcBlockAveragedJoint2Ch(x0: Float64Array, x1: Float64Array): number {
  let acc = 0
  for (let b = 0; b < LZC_BLOCK_COUNT; b++) {
    const s0 = x0.subarray(b * LZC_BLOCK_SAMPLES, (b + 1) * LZC_BLOCK_SAMPLES)
    const s1 = x1.subarray(b * LZC_BLOCK_SAMPLES, (b + 1) * LZC_BLOCK_SAMPLES)
    const b0 = binarizeMedian(s0)
    const b1 = binarizeMedian(s1)
    const interleaved = new Uint8Array(LZC_BLOCK_SAMPLES * 2)
    for (let t = 0; t < LZC_BLOCK_SAMPLES; t++) {
      interleaved[2 * t] = b0[t]!
      interleaved[2 * t + 1] = b1[t]!
    }
    acc += lz76FromBits(interleaved)
  }
  return acc / LZC_BLOCK_COUNT
}

// Normalized order-3 Bandt-Pompe ordinal-pattern permutation entropy (lag = 1 sample).
function permutationEntropyOrder3(x: Float64Array): number {
  const n = x.length
  if (n < 3) return 0
  const counts = new Float64Array(6)
  const total = n - 2
  for (let i = 0; i < total; i++) {
    const a = x[i]!
    const b = x[i + 1]!
    const c = x[i + 2]!
    let pat = 0
    if (a <= b) {
      if (b <= c) pat = 0
      else if (a <= c) pat = 1
      else pat = 2
    } else {
      if (a <= c) pat = 3
      else if (b <= c) pat = 4
      else pat = 5
    }
    counts[pat] = counts[pat]! + 1
  }
  let h = 0
  for (let p = 0; p < 6; p++) {
    const prob = counts[p]! / total
    if (prob > 1e-18) h -= prob * Math.log(prob)
  }
  return h / Math.log(6)
}

// =================================================================================================
// Strictly SPD Correlation Matrix, Cholesky & Gaussian MI
// =================================================================================================

function choleskyMinDiag(mat: readonly (readonly number[])[]): number | null {
  const n = mat.length
  const L: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  let minD = Infinity
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = mat[i]![j]!
      for (let k = 0; k < j; k++) s -= L[i]![k]! * L[j]![k]!
      if (i === j) {
        if (!Number.isFinite(s) || s <= 1e-14) return null
        const d = Math.sqrt(s)
        L[i]![j] = d
        if (d < minD) minD = d
      } else {
        L[i]![j] = s / L[j]![j]!
      }
    }
  }
  return minD
}

function logDetSpd(mat: readonly (readonly number[])[]): number {
  const n = mat.length
  const L: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  let acc = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = mat[i]![j]!
      for (let k = 0; k < j; k++) s -= L[i]![k]! * L[j]![k]!
      if (i === j) {
        const d = Math.sqrt(Math.max(s, 1e-18))
        L[i]![j] = d
        acc += 2.0 * Math.log(d)
      } else {
        L[i]![j] = s / L[j]![j]!
      }
    }
  }
  return acc
}

function subMatrix(mat: readonly (readonly number[])[], idxs: readonly number[]): number[][] {
  return idxs.map((r) => idxs.map((c) => mat[r]![c]!))
}

function computeZeroRidgeSpdCorrelation(channels: readonly Float64Array[]): {
  readonly corr: number[][]
  readonly minCholeskyDiag: number
} | null {
  const c = channels.length
  const n = channels[0]!.length
  const means = new Float64Array(c)
  const stds = new Float64Array(c)
  for (let i = 0; i < c; i++) {
    const ch = channels[i]!
    let m = 0
    for (let t = 0; t < n; t++) m += ch[t]!
    m /= n
    means[i] = m
    let v = 0
    for (let t = 0; t < n; t++) {
      const d = ch[t]! - m
      v += d * d
    }
    v /= n - 1
    if (!Number.isFinite(v) || v <= 1e-12) return null
    stds[i] = Math.sqrt(v)
  }

  const corr: number[][] = Array.from({ length: c }, () => new Array<number>(c).fill(0))
  for (let i = 0; i < c; i++) {
    corr[i]![i] = 1.0
    const ci = channels[i]!
    const mi = means[i]!
    const si = stds[i]!
    for (let j = i + 1; j < c; j++) {
      const cj = channels[j]!
      const mj = means[j]!
      const sj = stds[j]!
      let cov = 0
      for (let t = 0; t < n; t++) cov += (ci[t]! - mi) * (cj[t]! - mj)
      cov /= n - 1
      const r = cov / (si * sj)
      if (!Number.isFinite(r)) return null
      corr[i]![j] = r
      corr[j]![i] = r
    }
  }

  const minDiag = choleskyMinDiag(corr)
  if (minDiag === null || minDiag <= 1e-4) return null
  return { corr, minCholeskyDiag: minDiag }
}

function gaussianBint6(corr: readonly (readonly number[])[]): {
  readonly bIntMinCut: number
  readonly miFpzPz: number
} {
  const ldFull = logDetSpd(corr)
  let minMi = Infinity
  for (let mask = 1; mask < 32; mask++) {
    const a: number[] = []
    const b: number[] = []
    for (let i = 0; i < 6; i++) {
      if ((mask & (1 << i)) !== 0) a.push(i)
      else b.push(i)
    }
    const mi = 0.5 * (logDetSpd(subMatrix(corr, a)) + logDetSpd(subMatrix(corr, b)) - ldFull)
    if (mi < minMi) minMi = mi
  }
  const miFpzPz =
    0.5 * (logDetSpd(subMatrix(corr, [0, 1, 2])) + logDetSpd(subMatrix(corr, [3, 4, 5])) - ldFull)
  return {
    bIntMinCut: Math.max(0, minMi),
    miFpzPz: Math.max(0, miFpzPz),
  }
}

function rms1sEnvelope(x: Float64Array, srHz: number): Float64Array {
  const nSec = Math.floor(x.length / srHz)
  const out = new Float64Array(nSec)
  for (let s = 0; s < nSec; s++) {
    let acc = 0
    const base = s * srHz
    for (let k = 0; k < srHz; k++) {
      const v = x[base + k]!
      acc += v * v
    }
    out[s] = Math.sqrt(acc / srHz)
  }
  return out
}

function rmsTotal(x: Float64Array): number {
  let acc = 0
  for (let i = 0; i < x.length; i++) acc += x[i]! * x[i]!
  return Math.sqrt(acc / x.length)
}

function meanAndStd(x: Float64Array): { readonly mean: number; readonly std: number } {
  let m = 0
  for (let i = 0; i < x.length; i++) m += x[i]!
  m /= x.length
  let v = 0
  for (let i = 0; i < x.length; i++) {
    const d = x[i]! - m
    v += d * d
  }
  v /= Math.max(1, x.length - 1)
  return { mean: m, std: Math.sqrt(Math.max(0, v)) }
}

function unpackUpperTri(ut: readonly number[], dim: number): number[][] {
  const m: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
  let p = 0
  for (let i = 0; i < dim; i++) {
    m[i]![i] = 1.0
    for (let j = i + 1; j < dim; j++) {
      const v = ut[p++]!
      m[i]![j] = v
      m[j]![i] = v
    }
  }
  return m
}

// =================================================================================================
// Single-Epoch Evaluation & Multi-Epoch Condition-Blind Aggregation
// =================================================================================================

interface RawEpochMetrics {
  readonly windowSec: readonly [number, number]
  readonly byteRange: string
  readonly sliceSha256: string
  readonly rawBytes: number
  readonly railFpz: number
  readonly railPz: number
  readonly rmsFpz: number
  readonly rmsPz: number
  readonly rmsEog: number
  readonly emgMean: number
  readonly emgRms: number
  readonly emgStd: number
  readonly fpzPsd: WelchChannelSummary
  readonly pzPsd: WelchChannelSummary
  readonly lzcFpz: number
  readonly lzcPz: number
  readonly lzcMean: number
  readonly lzcJoint: number
  readonly peMean: number
  readonly broadbandCorr: number
  readonly corr6: number[][]
  readonly corr4: number[][]
  readonly trLzcMean: number
  readonly trLzcJoint: number
  readonly trCorr6: number[][]
  readonly faLzcMean: number
  readonly faLzcJoint: number
  readonly faCorr6List: readonly (number[][])[]
  readonly maxFourierPsdRelErr: number
  readonly maxFourierVarRelErr: number
}

interface StateExtraction {
  readonly state: 'wake' | 'nrem_n3' | 'rem'
  readonly epoch_count: number
  readonly windows_sec: readonly (readonly [number, number])[]
  readonly byte_ranges: readonly string[]
  readonly edf_slice_sha256: string
  readonly edf_slice_sha256s: readonly string[]
  readonly total_raw_bytes: number
  readonly samples_per_epoch_100hz: number
  readonly lzc_block_count: number
  readonly lzc_covered_sec: number
  readonly max_rail_fraction_fpz_cz: number
  readonly max_rail_fraction_pz_oz: number
  readonly rms_uv_fpz_cz: number
  readonly rms_uv_pz_oz: number
  readonly eog_rms_uv: number
  readonly emg_mean_uv: number
  readonly emg_rms_uv: number
  readonly emg_std_uv: number
  readonly ridge_applied_6x6: number
  readonly min_cholesky_diag_6x6: number
  readonly ridge_applied_4x4: number
  readonly min_cholesky_diag_4x4: number
  readonly fpz_cz_psd: WelchChannelSummary
  readonly pz_oz_psd: WelchChannelSummary
  readonly h_spec_norm_mean: number
  readonly spectral_slope_mean: number
  readonly lzc_fpz_cz: number
  readonly lzc_pz_oz: number
  readonly lzc_mean: number
  readonly lzc_joint_2ch: number
  readonly perm_entropy_norm_mean: number
  readonly broadband_fpz_pz_corr: number
  readonly corr_6x6_ut: readonly number[]
  readonly corr_4x4_periph_ut: readonly number[]
  readonly surrogates: {
    readonly time_rev_shift_lzc_mean: number
    readonly time_rev_shift_lzc_joint_2ch: number
    readonly time_rev_shift_bint_6x6: number
    readonly time_rev_shift_mi_fpz_pz: number
    readonly fourier_angle_ensemble_size: number
    readonly fourier_angle_exact_length: number
    readonly fourier_angle_max_psd_rel_err: number
    readonly fourier_angle_max_var_rel_err: number
    readonly fourier_angle_lzc_mean: number
    readonly fourier_angle_lzc_joint_2ch: number
    readonly fourier_angle_bint_6x6: number
    readonly fourier_angle_mi_fpz_pz: number
  }
}

function buildCorticalEnvelope6(fpz: Float64Array, pz: Float64Array): readonly Float64Array[] {
  return [
    analyticBandEnvelope(fpz, EEG_SR_HZ, 0.5, 4.0, 0.4),
    analyticBandEnvelope(fpz, EEG_SR_HZ, 4.0, 13.0, 0.5),
    analyticBandEnvelope(fpz, EEG_SR_HZ, 13.0, 45.0, 0.5),
    analyticBandEnvelope(pz, EEG_SR_HZ, 0.5, 4.0, 0.4),
    analyticBandEnvelope(pz, EEG_SR_HZ, 4.0, 13.0, 0.5),
    analyticBandEnvelope(pz, EEG_SR_HZ, 13.0, 45.0, 0.5),
  ]
}

function evaluateSingleEpoch(
  recStart: number,
  nRec: number,
  byteRangeStr: string,
  sliceBuf: Buffer,
  sliceSha256: string,
  hdr: EdfHeader,
  idxFpz: number,
  idxPz: number,
  idxEog: number,
  idxEmg: number,
): RawEpochMetrics | null {
  const fpzDec = decodeEdfChannelPhysical(sliceBuf, hdr, idxFpz, nRec)
  const pzDec = decodeEdfChannelPhysical(sliceBuf, hdr, idxPz, nRec)
  const eogDec = decodeEdfChannelPhysical(sliceBuf, hdr, idxEog, nRec)
  const emgDec = decodeEdfChannelPhysical(sliceBuf, hdr, idxEmg, nRec)

  // Uniform condition-blind physical sensor artifact QC across W, N3, and R
  if (fpzDec.railFraction > 0.02 || pzDec.railFraction > 0.02 || eogDec.railFraction > 0.02) {
    return null
  }

  const fpzBp = symmetricFftBandpass(fpzDec.samples, EEG_SR_HZ, 0.5, 45.0, 0.4)
  const pzBp = symmetricFftBandpass(pzDec.samples, EEG_SR_HZ, 0.5, 45.0, 0.4)
  const eogBp = symmetricFftBandpass(eogDec.samples, EEG_SR_HZ, 0.5, 45.0, 0.4)

  const rmsFpz = rmsTotal(fpzBp)
  const rmsPz = rmsTotal(pzBp)
  const rmsEog = rmsTotal(eogBp)
  const emgStats = meanAndStd(emgDec.samples)
  const rmsEmg = rmsTotal(emgDec.samples)

  if (
    !Number.isFinite(rmsFpz) ||
    !Number.isFinite(rmsPz) ||
    !Number.isFinite(rmsEog) ||
    !Number.isFinite(rmsEmg)
  ) {
    return null
  }
  if (rmsFpz < 0.05 || rmsFpz > 200 || rmsPz < 0.05 || rmsPz > 200) return null
  if (rmsEog < 0.05 || rmsEog > 150 || emgStats.std <= 1e-6) return null

  // 6x6 multi-band cortical mirror-padded analytic envelope correlation (strictly SPD, zero ridge)
  const env6 = buildCorticalEnvelope6(fpzBp, pzBp)
  const spd6 = computeZeroRidgeSpdCorrelation(env6)
  if (spd6 === null) return null

  // 4x4 1 Hz RMS scalp-plus-peripheral correlation (strictly SPD, zero ridge)
  const fpz1hz = rms1sEnvelope(fpzBp, EEG_SR_HZ)
  const pz1hz = rms1sEnvelope(pzBp, EEG_SR_HZ)
  const eog1hz = rms1sEnvelope(eogBp, EEG_SR_HZ)
  if (emgDec.samples.length !== fpz1hz.length) return null
  const spd4 = computeZeroRidgeSpdCorrelation([fpz1hz, pz1hz, eog1hz, emgDec.samples])
  if (spd4 === null) return null

  // Welch PSD & spectral complexity
  const fpzPsd = welchPsdAndMetrics(fpzBp, EEG_SR_HZ, 256)
  const pzPsd = welchPsdAndMetrics(pzBp, EEG_SR_HZ, 256)

  // Broadband 2-channel correlation
  const spd2 = computeZeroRidgeSpdCorrelation([fpzBp, pzBp])
  const broadbandCorr = spd2 ? spd2.corr[0]![1]! : 0

  // LZ76 & Bandt-Pompe order-3 permutation entropy
  const lzcFpz = lzcBlockAveraged1Ch(fpzBp)
  const lzcPz = lzcBlockAveraged1Ch(pzBp)
  const lzcMean = 0.5 * (lzcFpz + lzcPz)
  const lzcJoint = lzcBlockAveragedJoint2Ch(fpzBp, pzBp)
  const peMean = 0.5 * (permutationEntropyOrder3(fpzBp) + permutationEntropyOrder3(pzBp))

  // Surrogate 1: Time-reversed channel 0 + half-epoch cyclically shifted channel 1
  const n = fpzBp.length
  const fpzRev = new Float64Array(n)
  const pzShift = new Float64Array(n)
  const halfShift = n >> 1
  for (let t = 0; t < n; t++) {
    fpzRev[t] = fpzBp[n - 1 - t]!
    pzShift[t] = pzBp[(t + halfShift) % n]!
  }
  const trLzcMean = 0.5 * (lzcBlockAveraged1Ch(fpzRev) + lzcBlockAveraged1Ch(pzShift))
  const trLzcJoint = lzcBlockAveragedJoint2Ch(fpzRev, pzShift)
  const trSpd6 = computeZeroRidgeSpdCorrelation(buildCorticalEnvelope6(fpzRev, pzShift))
  if (trSpd6 === null) return null

  // Surrogate 2: Exact length-6000 Bluestein DFT 5-prime quadratic-Weyl Fourier-angle ensemble
  // Retain each member's 6x6 correlation matrix so aggregateEpochs evaluates nonlinear MI/B_int
  // ONCE on each K-epoch-averaged matrix (exact match to real f(mean_k C_real^(k))).
  let faLzcMeanAcc = 0
  let faLzcJointAcc = 0
  const faCorr6List: number[][][] = []
  let maxPsdRelErr = 0
  let maxVarRelErr = 0
  for (let m = 0; m < WEYL_PRIMES_CH0.length; m++) {
    const s0 = fourierAngleSurrogateExact(fpzBp, WEYL_PRIMES_CH0[m]!, WEYL_LINEAR_PRIMES_CH0[m]!)
    const s1 = fourierAngleSurrogateExact(pzBp, WEYL_PRIMES_CH1[m]!, WEYL_LINEAR_PRIMES_CH1[m]!)
    maxPsdRelErr = Math.max(maxPsdRelErr, s0.maxPsdRelErr, s1.maxPsdRelErr)
    maxVarRelErr = Math.max(maxVarRelErr, s0.varRelErr, s1.varRelErr)
    faLzcMeanAcc += 0.5 * (lzcBlockAveraged1Ch(s0.signal) + lzcBlockAveraged1Ch(s1.signal))
    faLzcJointAcc += lzcBlockAveragedJoint2Ch(s0.signal, s1.signal)
    const sSpd6 = computeZeroRidgeSpdCorrelation(buildCorticalEnvelope6(s0.signal, s1.signal))
    if (sSpd6 === null) return null
    faCorr6List.push(sSpd6.corr)
  }
  const ensN = WEYL_PRIMES_CH0.length

  return {
    windowSec: [roundTo(recStart * hdr.recDurSec, 2), roundTo((recStart + nRec) * hdr.recDurSec, 2)],
    byteRange: byteRangeStr,
    sliceSha256,
    rawBytes: sliceBuf.length,
    railFpz: fpzDec.railFraction,
    railPz: pzDec.railFraction,
    rmsFpz,
    rmsPz,
    rmsEog,
    emgMean: emgStats.mean,
    emgRms: rmsEmg,
    emgStd: emgStats.std,
    fpzPsd,
    pzPsd,
    lzcFpz,
    lzcPz,
    lzcMean,
    lzcJoint,
    peMean,
    broadbandCorr,
    corr6: spd6.corr,
    corr4: spd4.corr,
    trLzcMean,
    trLzcJoint,
    trCorr6: trSpd6.corr,
    faLzcMean: faLzcMeanAcc / ensN,
    faLzcJoint: faLzcJointAcc / ensN,
    faCorr6List,
    maxFourierPsdRelErr: maxPsdRelErr,
    maxFourierVarRelErr: maxVarRelErr,
  }
}

function aggregateEpochs(
  state: 'wake' | 'nrem_n3' | 'rem',
  epochs: readonly RawEpochMetrics[],
): StateExtraction {
  const k = epochs.length
  if (k === 0) throw new Error(`Cannot aggregate zero epochs for ${state}`)
  const avg = (f: (e: RawEpochMetrics) => number) => epochs.reduce((acc, e) => acc + f(e), 0) / k

  const avgPsd = (pick: (e: RawEpochMetrics) => WelchChannelSummary): WelchChannelSummary => {
    const delta = avg((e) => pick(e).delta_05_4hz)
    const theta = avg((e) => pick(e).theta_4_8hz)
    const alpha = avg((e) => pick(e).alpha_8_13hz)
    const sigma = avg((e) => pick(e).sigma_12_16hz)
    const beta = avg((e) => pick(e).beta_13_30hz)
    const gamma = avg((e) => pick(e).gamma_30_45hz)
    const broadband = avg((e) => pick(e).broadband_05_45hz)
    const slope = avg((e) => pick(e).spectral_slope_2_30hz)
    const hSpec = avg((e) => pick(e).h_spec_norm)
    return {
      delta_05_4hz: roundTo(delta, 4),
      theta_4_8hz: roundTo(theta, 4),
      alpha_8_13hz: roundTo(alpha, 4),
      sigma_12_16hz: roundTo(sigma, 4),
      beta_13_30hz: roundTo(beta, 4),
      gamma_30_45hz: roundTo(gamma, 4),
      broadband_05_45hz: roundTo(broadband, 4),
      delta_to_beta_ratio: roundTo(delta / Math.max(beta, 1e-9), 5),
      theta_to_delta_ratio: roundTo(theta / Math.max(delta, 1e-9), 5),
      spectral_slope_2_30hz: roundTo(slope, 5),
      h_spec_norm: roundTo(hSpec, 6),
    }
  }

  const avgCorr = (dim: number, pick: (e: RawEpochMetrics) => number[][]): number[][] => {
    const mat: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
    for (let r = 0; r < dim; r++) {
      mat[r]![r] = 1.0
      for (let c = r + 1; c < dim; c++) {
        let s = 0
        for (const e of epochs) s += pick(e)[r]![c]!
        const v = s / k
        mat[r]![c] = v
        mat[c]![r] = v
      }
    }
    return mat
  }

  const corr6 = avgCorr(6, (e) => e.corr6)
  const corr4 = avgCorr(4, (e) => e.corr4)
  const corr6Ut = packStrictUpperTri(corr6, 6)
  const corr4Ut = packStrictUpperTri(corr4, 6)
  const minDiag6 = choleskyMinDiag(unpackUpperTri(corr6Ut, 6))
  const minDiag4 = choleskyMinDiag(unpackUpperTri(corr4Ut, 4))
  if (minDiag6 === null || minDiag6 <= 1e-4) {
    throw new Error(`Aggregated 6x6 correlation failed zero-ridge SPD Cholesky for ${state}`)
  }
  if (minDiag4 === null || minDiag4 <= 1e-4) {
    throw new Error(`Aggregated 4x4 correlation failed zero-ridge SPD Cholesky for ${state}`)
  }

  // Matched K-epoch correlation-averaged nonlinear estimator for surrogates:
  // Real EEG evaluates f(mean_k C_real^(k)) once on the K-epoch average, so surrogates must
  // evaluate f(mean_k C_tr^(k)) and mean_m f(mean_k C_fa^(k,m)) on K-epoch-averaged matrices.
  const avgTrCorr6 = unpackUpperTri(packStrictUpperTri(avgCorr(6, (e) => e.trCorr6), 6), 6)
  const minDiagTr6 = choleskyMinDiag(avgTrCorr6)
  if (minDiagTr6 === null || minDiagTr6 <= 1e-4) {
    throw new Error(`Aggregated time-reversed 6x6 correlation failed SPD Cholesky for ${state}`)
  }
  const trIntMatched = gaussianBint6(avgTrCorr6)

  const ensN = WEYL_PRIMES_CH0.length
  let faBintMatchedAcc = 0
  let faMiMatchedAcc = 0
  for (let m = 0; m < ensN; m++) {
    const avgFaCorr6m = unpackUpperTri(
      packStrictUpperTri(
        avgCorr(6, (e) => e.faCorr6List[m]!),
        6,
      ),
      6,
    )
    const minDiagFam = choleskyMinDiag(avgFaCorr6m)
    if (minDiagFam === null || minDiagFam <= 1e-4) {
      throw new Error(`Aggregated Fourier-angle[${m}] 6x6 correlation failed SPD Cholesky for ${state}`)
    }
    const faIntm = gaussianBint6(avgFaCorr6m)
    faBintMatchedAcc += faIntm.bIntMinCut
    faMiMatchedAcc += faIntm.miFpzPz
  }
  const faBintMatched = faBintMatchedAcc / ensN
  const faMiMatched = faMiMatchedAcc / ensN

  const fpzPsd = avgPsd((e) => e.fpzPsd)
  const pzPsd = avgPsd((e) => e.pzPsd)
  const sliceShas = epochs.map((e) => e.sliceSha256)
  const combinedSliceSha = sha256Hex(sliceShas.join(':'))
  const maxPsdErr = Math.max(...epochs.map((e) => e.maxFourierPsdRelErr))
  const maxVarErr = Math.max(...epochs.map((e) => e.maxFourierVarRelErr))

  return {
    state,
    epoch_count: k,
    windows_sec: epochs.map((e) => e.windowSec),
    byte_ranges: epochs.map((e) => e.byteRange),
    edf_slice_sha256: combinedSliceSha,
    edf_slice_sha256s: sliceShas,
    total_raw_bytes: epochs.reduce((acc, e) => acc + e.rawBytes, 0),
    samples_per_epoch_100hz: EPOCH_SEC * EEG_SR_HZ,
    lzc_block_count: LZC_BLOCK_COUNT,
    lzc_covered_sec: (LZC_BLOCK_COUNT * LZC_BLOCK_SAMPLES) / EEG_SR_HZ,
    max_rail_fraction_fpz_cz: roundTo(Math.max(...epochs.map((e) => e.railFpz)), 6),
    max_rail_fraction_pz_oz: roundTo(Math.max(...epochs.map((e) => e.railPz)), 6),
    rms_uv_fpz_cz: roundTo(avg((e) => e.rmsFpz), 4),
    rms_uv_pz_oz: roundTo(avg((e) => e.rmsPz), 4),
    eog_rms_uv: roundTo(avg((e) => e.rmsEog), 4),
    emg_mean_uv: roundTo(avg((e) => e.emgMean), 5),
    emg_rms_uv: roundTo(avg((e) => e.emgRms), 5),
    emg_std_uv: roundTo(avg((e) => e.emgStd), 5),
    ridge_applied_6x6: 0,
    min_cholesky_diag_6x6: roundTo(minDiag6, 6),
    ridge_applied_4x4: 0,
    min_cholesky_diag_4x4: roundTo(minDiag4, 6),
    fpz_cz_psd: fpzPsd,
    pz_oz_psd: pzPsd,
    h_spec_norm_mean: roundTo(0.5 * (fpzPsd.h_spec_norm + pzPsd.h_spec_norm), 6),
    spectral_slope_mean: roundTo(
      0.5 * (fpzPsd.spectral_slope_2_30hz + pzPsd.spectral_slope_2_30hz),
      5,
    ),
    lzc_fpz_cz: roundTo(avg((e) => e.lzcFpz), 6),
    lzc_pz_oz: roundTo(avg((e) => e.lzcPz), 6),
    lzc_mean: roundTo(avg((e) => e.lzcMean), 6),
    lzc_joint_2ch: roundTo(avg((e) => e.lzcJoint), 6),
    perm_entropy_norm_mean: roundTo(avg((e) => e.peMean), 6),
    broadband_fpz_pz_corr: roundTo(avg((e) => e.broadbandCorr), 6),
    corr_6x6_ut: corr6Ut,
    corr_4x4_periph_ut: corr4Ut,
    surrogates: {
      time_rev_shift_lzc_mean: roundTo(avg((e) => e.trLzcMean), 6),
      time_rev_shift_lzc_joint_2ch: roundTo(avg((e) => e.trLzcJoint), 6),
      time_rev_shift_bint_6x6: roundTo(trIntMatched.bIntMinCut, 6),
      time_rev_shift_mi_fpz_pz: roundTo(trIntMatched.miFpzPz, 6),
      fourier_angle_ensemble_size: WEYL_PRIMES_CH0.length,
      fourier_angle_exact_length: EPOCH_SEC * EEG_SR_HZ,
      fourier_angle_max_psd_rel_err: Number(maxPsdErr.toExponential(3)),
      fourier_angle_max_var_rel_err: Number(maxVarErr.toExponential(3)),
      fourier_angle_lzc_mean: roundTo(avg((e) => e.faLzcMean), 6),
      fourier_angle_lzc_joint_2ch: roundTo(avg((e) => e.faLzcJoint), 6),
      fourier_angle_bint_6x6: roundTo(faBintMatched, 6),
      fourier_angle_mi_fpz_pz: roundTo(faMiMatched, 6),
    },
  }
}

// Condition-blind non-overlapping candidate window generator (2 consecutive 30 s records = 60 s,
// spaced strictly >= 60 s apart so selected epochs never overlap).
function buildNonOverlappingCandidates(
  runs: readonly StageRun[],
  stage: 'W' | 'N3' | 'R',
  recDurSec: number,
  numRecords: number,
  firstSleepSec: number,
): readonly { readonly recStart: number; readonly nRec: number }[] {
  const nRec = Math.round(EPOCH_SEC / recDurSec)
  const out: { readonly recStart: number; readonly nRec: number }[] = []
  const usedStarts: number[] = []

  const pushCandidate = (run: StageRun, recStart: number) => {
    if (recStart < 0 || recStart + nRec > numRecords) return
    const wStart = recStart * recDurSec
    const wEnd = (recStart + nRec) * recDurSec
    if (wStart < run.startSec - 1e-6 || wEnd > run.endSec + 1e-6) return
    for (const prev of usedStarts) {
      if (Math.abs(prev - recStart) < nRec) return
    }
    usedStarts.push(recStart)
    out.push({ recStart, nRec })
  }

  const matching = runs.filter((r) => r.stage === stage && r.durationSec >= 90)

  if (stage === 'W') {
    // Pre-sleep quiet wakefulness inside [firstSleepSec - 3600, firstSleepSec - 60] stepping
    // outward from 600 s pre-sleep in non-overlapping 2-minute intervals, then remaining Wake runs.
    for (const r of matching) {
      if (r.startSec < firstSleepSec && r.endSec > Math.max(0, firstSleepSec - 3600)) {
        const hiSec = Math.min(r.endSec, firstSleepSec - 60)
        const loSec = Math.max(r.startSec, firstSleepSec - 3600)
        const anchor = Math.max(loSec, Math.min(hiSec - EPOCH_SEC, firstSleepSec - 600))
        const anchorRec = Math.floor(anchor / recDurSec)
        for (let step = 0; step <= 30; step++) {
          pushCandidate(r, anchorRec - step * 4)
          if (step > 0) pushCandidate(r, anchorRec + step * 4)
        }
      }
    }
    for (const r of matching) {
      const midRec = Math.floor(((r.startSec + r.endSec) * 0.5 - EPOCH_SEC * 0.5) / recDurSec)
      pushCandidate(r, midRec)
      const firstRec = Math.ceil(r.startSec / recDurSec) + 1
      const lastRec = Math.floor(r.endSec / recDurSec) - nRec - 1
      for (let rec = firstRec; rec <= lastRec; rec += 4) {
        pushCandidate(r, rec)
      }
    }
  } else {
    // Spread across distinct >= 90 s runs first (interior midpoint of each run), then interior
    // non-overlapping 60 s slices within longer runs.
    for (const r of matching) {
      const midRec = Math.floor(((r.startSec + r.endSec) * 0.5 - EPOCH_SEC * 0.5) / recDurSec)
      pushCandidate(r, midRec)
    }
    for (const r of matching) {
      const firstRec = Math.ceil(r.startSec / recDurSec) + 1
      const lastRec = Math.floor(r.endSec / recDurSec) - nRec - 1
      for (let rec = firstRec; rec <= lastRec; rec += 3) {
        pushCandidate(r, rec)
      }
    }
  }

  return out
}

// =================================================================================================
// Main Sleep-EDF Extraction Driver
// =================================================================================================

interface SubjectRecord {
  readonly subject_id: string
  readonly psg_filename: string
  readonly hypnogram_filename: string
  readonly official_psg_full_sha256: string
  readonly official_hypnogram_sha256: string
  readonly verified_hypnogram_sha256: string
  readonly edf_header_sha256: string
  readonly recording_duration_sec: number
  readonly first_sleep_onset_sec: number
  readonly stage_totals_sec: {
    readonly wake: number
    readonly nrem_n1: number
    readonly nrem_n2: number
    readonly nrem_n3_n4: number
    readonly rem: number
  }
  readonly wake: StateExtraction
  readonly nrem_n3: StateExtraction
  readonly rem: StateExtraction
}

interface ExclusionRecord {
  readonly subject_id: string
  readonly reason: string
}

function parseSha256Sums(raw: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const line of raw.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parts = trimmed.split(/\s+/)
    if (parts.length >= 2 && /^[0-9a-f]{64}$/.test(parts[0]!)) {
      map.set(parts[1]!, parts[0]!)
    }
  }
  return map
}

function compactJson(obj: unknown): string {
  const pretty = JSON.stringify(obj, null, 2)
  return pretty.replace(
    /\[\n(\s+(?:-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|"[^"]*"),?\n)+\s+\]/g,
    (block) => {
      const inner = block
        .slice(1, -1)
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .join('')
      return `[${inner}]`
    },
  )
}

async function extractSleepEdf(): Promise<Record<string, unknown>> {
  const sumsRes = await fetchCachedBuffer(
    `${PHYSIONET_BASE}/SHA256SUMS.txt`,
    resolve(RAW_ROOT, 'SHA256SUMS.txt'),
  )
  const shaMap = parseSha256Sums(sumsRes.buf.toString('utf8'))

  const subjects: SubjectRecord[] = []
  const exclusions: ExclusionRecord[] = []
  let globalMaxPsdErr = 0
  let globalMaxVarErr = 0

  for (const prefix of CANDIDATE_PREFIXES) {
    if (subjects.length >= TARGET_SUBJECT_COUNT) break

    const psgRel = `sleep-cassette/${prefix}E0-PSG.edf`
    const officialPsgSha = shaMap.get(psgRel)
    let hypRel: string | undefined
    let officialHypSha: string | undefined
    for (const [k, v] of shaMap.entries()) {
      if (k.startsWith(`sleep-cassette/${prefix}E`) && k.endsWith('-Hypnogram.edf')) {
        hypRel = k
        officialHypSha = v
        break
      }
    }

    if (!officialPsgSha || !hypRel || !officialHypSha) {
      exclusions.push({
        subject_id: prefix,
        reason: 'missing E0 PSG or matching Hypnogram entry in official SHA256SUMS.txt',
      })
      continue
    }

    const hypFilename = hypRel.split('/')[1]!
    const psgFilename = psgRel.split('/')[1]!
    const hypRes = await fetchCachedBuffer(
      `${PHYSIONET_BASE}/${hypRel}`,
      resolve(RAW_ROOT, hypFilename),
    )
    if (hypRes.sha256 !== officialHypSha) {
      throw new Error(
        `SHA-256 mismatch on ${hypRel}: got ${hypRes.sha256}, official ${officialHypSha}`,
      )
    }

    const psgUrl = `${PHYSIONET_BASE}/${psgRel}`
    const probeRes = await fetchCachedBuffer(
      psgUrl,
      resolve(RAW_ROOT, `${prefix}-header-probe.bin`),
      { start: 0, end: 255 },
    )
    const headerBytes = parseInt(probeRes.buf.subarray(184, 192).toString('latin1').trim(), 10)
    const hdrRes = await fetchCachedBuffer(
      psgUrl,
      resolve(RAW_ROOT, `${prefix}-header-${headerBytes}.bin`),
      { start: 0, end: headerBytes - 1 },
    )
    const hdr = parseEdfHeader(hdrRes.buf)
    const recordingDurationSec = hdr.numRecords * hdr.recDurSec

    const idxFpz = hdr.labels.indexOf('EEG Fpz-Cz')
    const idxPz = hdr.labels.indexOf('EEG Pz-Oz')
    const idxEog = hdr.labels.indexOf('EOG horizontal')
    const idxEmg = hdr.labels.indexOf('EMG submental')
    if (idxFpz < 0 || idxPz < 0 || idxEog < 0 || idxEmg < 0) {
      exclusions.push({
        subject_id: prefix,
        reason: `missing core PSG channel(s) in EDF header: ${hdr.labels.join(', ')}`,
      })
      continue
    }

    const events = parseHypnogramEdfPlus(hypRes.buf)
    const runs = coalesceStageRuns(events, recordingDurationSec)
    const firstSleep = runs.find(
      (r) => r.stage === 'N1' || r.stage === 'N2' || r.stage === 'N3' || r.stage === 'R',
    )
    if (!firstSleep) {
      exclusions.push({ subject_id: prefix, reason: 'no scored sleep epochs in hypnogram' })
      continue
    }

    const stageTotals = { wake: 0, nrem_n1: 0, nrem_n2: 0, nrem_n3_n4: 0, rem: 0 }
    for (const r of runs) {
      if (r.stage === 'W') stageTotals.wake += r.durationSec
      else if (r.stage === 'N1') stageTotals.nrem_n1 += r.durationSec
      else if (r.stage === 'N2') stageTotals.nrem_n2 += r.durationSec
      else if (r.stage === 'N3') stageTotals.nrem_n3_n4 += r.durationSec
      else if (r.stage === 'R') stageTotals.rem += r.durationSec
    }

    const collectState = async (
      stageCode: 'W' | 'N3' | 'R',
      stateKey: 'wake' | 'nrem_n3' | 'rem',
    ): Promise<StateExtraction | null> => {
      const cands = buildNonOverlappingCandidates(
        runs,
        stageCode,
        hdr.recDurSec,
        hdr.numRecords,
        firstSleep.startSec,
      )
      const collected: RawEpochMetrics[] = []
      for (const cand of cands.slice(0, 14)) {
        if (collected.length >= TARGET_EPOCHS_PER_STATE) break
        const startByte = hdr.headerBytes + cand.recStart * hdr.recBytes
        const endByte = startByte + cand.nRec * hdr.recBytes - 1
        const sliceRes = await fetchCachedBuffer(
          psgUrl,
          resolve(RAW_ROOT, `${prefix}-${stateKey}-r${cand.recStart}-${cand.nRec}.bin`),
          { start: startByte, end: endByte },
        )
        const evaluated = evaluateSingleEpoch(
          cand.recStart,
          cand.nRec,
          `bytes=${startByte}-${endByte}`,
          sliceRes.buf,
          sliceRes.sha256,
          hdr,
          idxFpz,
          idxPz,
          idxEog,
          idxEmg,
        )
        if (evaluated !== null) {
          globalMaxPsdErr = Math.max(globalMaxPsdErr, evaluated.maxFourierPsdRelErr)
          globalMaxVarErr = Math.max(globalMaxVarErr, evaluated.maxFourierVarRelErr)
          collected.push(evaluated)
        }
      }
      if (collected.length === 0) return null
      return aggregateEpochs(stateKey, collected)
    }

    const n3State = await collectState('N3', 'nrem_n3')
    if (!n3State) {
      exclusions.push({
        subject_id: prefix,
        reason: 'no contiguous >= 90 s NREM N3/N4 slow-wave run passing physical sensor QC',
      })
      continue
    }
    const remState = await collectState('R', 'rem')
    if (!remState) {
      exclusions.push({
        subject_id: prefix,
        reason: 'no contiguous >= 90 s REM run passing physical sensor QC',
      })
      continue
    }
    const wakeState = await collectState('W', 'wake')
    if (!wakeState) {
      exclusions.push({
        subject_id: prefix,
        reason: 'no contiguous >= 90 s Wake run passing physical sensor QC',
      })
      continue
    }

    console.log(
      `  [OK] ${prefix}: W(K=${wakeState.epoch_count},lzc=${wakeState.lzc_mean.toFixed(4)},hSpec=${wakeState.h_spec_norm_mean.toFixed(4)},emg=${wakeState.emg_rms_uv.toFixed(2)},eog=${wakeState.eog_rms_uv.toFixed(1)}) ` +
        `N3(K=${n3State.epoch_count},lzc=${n3State.lzc_mean.toFixed(4)},hSpec=${n3State.h_spec_norm_mean.toFixed(4)},emg=${n3State.emg_rms_uv.toFixed(2)},eog=${n3State.eog_rms_uv.toFixed(1)}) ` +
        `R(K=${remState.epoch_count},lzc=${remState.lzc_mean.toFixed(4)},hSpec=${remState.h_spec_norm_mean.toFixed(4)},emg=${remState.emg_rms_uv.toFixed(2)},eog=${remState.eog_rms_uv.toFixed(1)})`,
    )

    subjects.push({
      subject_id: prefix,
      psg_filename: psgFilename,
      hypnogram_filename: hypFilename,
      official_psg_full_sha256: officialPsgSha,
      official_hypnogram_sha256: officialHypSha,
      verified_hypnogram_sha256: hypRes.sha256,
      edf_header_sha256: hdrRes.sha256,
      recording_duration_sec: roundTo(recordingDurationSec, 2),
      first_sleep_onset_sec: roundTo(firstSleep.startSec, 2),
      stage_totals_sec: {
        wake: roundTo(stageTotals.wake, 1),
        nrem_n1: roundTo(stageTotals.nrem_n1, 1),
        nrem_n2: roundTo(stageTotals.nrem_n2, 1),
        nrem_n3_n4: roundTo(stageTotals.nrem_n3_n4, 1),
        rem: roundTo(stageTotals.rem, 1),
      },
      wake: wakeState,
      nrem_n3: n3State,
      rem: remState,
    })
  }

  if (subjects.length !== TARGET_SUBJECT_COUNT) {
    throw new Error(
      `Collected ${subjects.length} valid subjects, expected exactly ${TARGET_SUBJECT_COUNT}`,
    )
  }

  return {
    schema: 'vibe-open-human-sleep-edfx-within-subject-v2',
    dataset_id: 'sleep-edfx-1.0.0',
    doi: 'doi:10.13026/C2X676',
    license: 'ODC-By-1.0',
    citation:
      'Kemp, B., Zwinderman, A. H., Tuk, B., Kamphuisen, H. A. C., & Oberye, J. J. L. (2000), Analysis of a sleep-dependent neuronal feedback loop: the slow-wave microcontinuity of the EEG, IEEE Trans. Biomed. Eng. 47(9):1185-1194, PhysioNet Sleep-EDF Database Expanded v1.0.0',
    physionet_base_url: `${PHYSIONET_BASE}/`,
    sha256sums_txt_sha256: sumsRes.sha256,
    selection_protocol:
      'First N=12 distinct Night-1 sleep-cassette subjects (SC4001..SC4191 in chronological order) possessing verified SHA-256 EDF+ hypnograms and clean contiguous >= 90 s runs of Wake (W), Deep NREM slow-wave sleep (stages 3/4 merged), and REM (R). Up to K=5 non-overlapping 60 s epochs per state are aggregated per subject under uniform condition-blind physical sensor QC (< 2% ADC rail saturation, EEG RMS in [0.05, 200] uV, EOG RMS in [0.05, 150] uV, non-flat EMG, and zero-ridge SPD Cholesky on both 6x6 cortical envelope and 4x4 peripheral correlation matrices).',
    exclusions,
    preprocessing: {
      eeg_sr_hz: EEG_SR_HZ,
      emg_sr_hz: 1,
      epoch_duration_sec: EPOCH_SEC,
      target_epochs_per_state: TARGET_EPOCHS_PER_STATE,
      filter: 'symmetric_fft_bandpass_0.5_45hz_mirror_padded_2s_hann_edge_0.4hz',
      hilbert_envelope: 'mirror_reflect_padded_2s_raised_cosine_tapered_analytic_signal_envelope',
      psd_method: 'welch_hann_256_samples_50pct_overlap_half_open_bands_0.5_45hz',
      spectral_slope_band_hz: [2, 30],
      lzc_method: 'exact_lz76_binary_median_threshold_7x800_samples_56s_of_60s',
      perm_entropy_method: 'bandt_pompe_order3_lag1_normalized_by_ln6',
      cortical_6x6_channels: [
        'fpz_cz_delta_05_4hz_env',
        'fpz_cz_theta_alpha_4_13hz_env',
        'fpz_cz_beta_gamma_13_45hz_env',
        'pz_oz_delta_05_4hz_env',
        'pz_oz_theta_alpha_4_13hz_env',
        'pz_oz_beta_gamma_13_45hz_env',
      ],
      periph_4x4_channels_1hz: [
        'fpz_cz_rms_1hz',
        'pz_oz_rms_1hz',
        'eog_horiz_rms_1hz',
        'emg_submental_1hz',
      ],
      surrogate_time_rev_shift:
        'fpz_cz_time_reversed_plus_pz_oz_half_epoch_30s_cyclic_shift_matched_k_epoch_corr_avg',
      surrogate_fourier_angle:
        'exact_length_6000_bluestein_chirpz_dft_five_prime_quadratic_weyl_zero_prng_zero_padding_matched_k_epoch_corr_avg',
      max_fourier_psd_rel_err: Number(globalMaxPsdErr.toExponential(3)),
      max_fourier_var_rel_err: Number(globalMaxVarErr.toExponential(3)),
    },
    subject_count: subjects.length,
    subjects,
  }
}

async function main(): Promise<void> {
  const commit = process.argv.includes('--commit')
  console.log('Extracting PhysioNet Sleep-EDF Expanded v1.0.0 multi-epoch within-subject cohort (N=12)...')
  const payload = await extractSleepEdf()
  const jsonText = compactJson(payload) + '\n'
  const byteLen = Buffer.byteLength(jsonText, 'utf8')

  if (/(?:^|[\s,:\[])-0(?:\.0+)?(?=$|[\s,\]}])/.test(jsonText)) {
    throw new Error('Negative zero detected in serialized JSON')
  }
  if (jsonText.includes(';')) {
    throw new Error('Semicolon detected in serialized JSON')
  }
  if (byteLen >= MAX_OUTPUT_BYTES) {
    throw new Error(`Output size ${(byteLen / 1024).toFixed(1)} KB exceeds 160 KB limit`)
  }

  const prep = payload.preprocessing as Record<string, unknown>
  console.log(`\n=== SLEEP-EDF MULTI-EPOCH EXTRACTION SUMMARY ===`)
  console.log(`  Output size:     ${(byteLen / 1024).toFixed(1)} KB (< 160 KB budget)`)
  console.log(`  Subjects:        ${payload.subject_count} (exclusions: ${(payload.exclusions as unknown[]).length})`)
  console.log(`  Max Fourier PSD: ${prep.max_fourier_psd_rel_err} (< 1e-11)`)
  console.log(`  Max Fourier Var: ${prep.max_fourier_var_rel_err} (< 1e-11)`)
  console.log(`  Dataset SHA:     ${sha256Hex(jsonText)}`)

  if (commit) {
    mkdirSync(OUT_DIR, { recursive: true })
    writeFileSync(OUT_PATH, jsonText, 'utf8')
    console.log(`  WROTE ${OUT_PATH}`)
  } else {
    console.log('  (dry-run report only, pass --commit to write JSON artifact)')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
