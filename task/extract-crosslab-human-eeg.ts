// =================================================================================================
// DETERMINISTIC CROSS-LAB OPEN-ACCESS HUMAN EEG & CLINICAL ANESTHESIA EXTRACTOR
// (OpenNeuro ds004541 Clinical Surgical General Anesthesia + OpenNeuro ds003751 DENS Emotion)
// =================================================================================================
//
// Zero external package dependencies (Node built-ins only), strictly deterministic (zero PRNG),
// zero working-directory dependence (resolves paths via import.meta.url).
//
// Streams bounded HTTP Range slices from public OpenNeuro S3 into gitignored
// `tmp/eeg-raw-crosslab/` (avoiding multi-gigabyte full-file downloads) and deterministically
// builds two compact, SHA-256-provenanced derived JSON datasets under `note/data/eeg/`:
//   1. `note/data/eeg/ds004541-clinical-anesthesia.json` (< 120 KB):
//      Clinical surgical general-anesthesia cohort from OpenNeuro ds004541
//      (doi:10.18112/openneuro.ds004541.v1.0.0, CC0, Saini Ferron et al., Pontificia Universidad
//      Catolica de Chile). Extracts pre-specified 60 s windows for baseline (pre-induction awake),
//      loc (loss of consciousness), and roc (recovery of consciousness) across all 7 complete
//      3-state surgical patients (sub-02, sub-03, sub-04, sub-07, sub-08, sub-09, sub-10, while
//      explicitly excluding sub-11 whose ses-01 and ses-02 events.tsv lack both loc and roc).
//      Computes 12-channel common clean scalp unipolar & clean-scalp CAR SPD correlation matrices,
//      Welch PSD bandpowers, normalized spectral entropy H_spec (1..45 Hz), deterministic LZ76
//      Lempel-Ziv complexity (unipolar & CAR), and strict channels.tsv status=good sensitivity
//      summaries.
//   2. `note/data/eeg/ds003751-dens-affective.json` (< 180 KB):
//      Second independent affective emotion EEG cohort from OpenNeuro ds003751 v1.0.2
//      (doi:10.18112/openneuro.ds003751.v1.0.2, DENS, Mishra et al., IIIT Allahabad). Uses exact
//      EGI HydroCel 128-channel chanlocs coordinates verified from the .set MAT v5 header to map
//      the 12 canonical bilateral 10-20 scalp channels (F3/F7/C3/T7/P3/O1, F4/F8/C4/T8/P4/O2)
//      plus reference Cz (E129) and 2 peripheral EMG channels (EMG, EMG_2). Verifies exact
//      sample-unit events.tsv timing against beh.tsv MouseClick timestamps and 100% stimulus-name
//      alignment, logs every upstream S3 missing-beh or truncated-.fdt exclusion explicitly across
//      all 40 subject directories, and extracts baseline + 20 s mid-clip ([10, 30] s) trial-level
//      EEG & EMG spectral features for all OLS-valid participants (flagged by fdt_complete and
//      trial_count for N=9 complete-file, N>=6-trial, and N>=4-trial sensitivity tiers).
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/extract-crosslab-human-eeg.ts [--commit]
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'

const SCRIPT_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(SCRIPT_PATH), '..')
const RAW_ROOT = resolve(REPO_ROOT, 'tmp/eeg-raw-crosslab')
const OUT_DIR = resolve(REPO_ROOT, 'note/data/eeg')

const S3_BASE = 'https://s3.amazonaws.com/openneuro.org'

// Symmetric 12-channel common clean scalp montage (5 left, 2 midline, 5 right) verified
// non-railed (0.5 < bp_std < 200 uV in 1..45 Hz) across all 3 windows in all 7 complete ds004541
// surgical patients.
const DS004541_COMMON_12 = [
  'Fp1',
  'AF3',
  'P5',
  'P3',
  'P1',
  'Fz',
  'POz',
  'Fp2',
  'AF4',
  'P6',
  'P4',
  'P2',
] as const

const DS004541_SUBJECTS = [
  'sub-02',
  'sub-03',
  'sub-04',
  'sub-07',
  'sub-08',
  'sub-09',
  'sub-10',
  'sub-11',
] as const

// All 40 subject directories present in OpenNeuro ds003751 v1.0.2 on S3.
const DS003751_ALL_SUBJECTS = [
  'sub-mit003',
  'sub-mit004',
  'sub-mit007',
  'sub-mit014',
  'sub-mit017',
  'sub-mit022',
  'sub-mit023',
  'sub-mit024',
  'sub-mit032',
  'sub-mit035',
  'sub-mit039',
  'sub-mit040',
  'sub-mit051',
  'sub-mit052',
  'sub-mit054',
  'sub-mit061',
  'sub-mit067',
  'sub-mit072',
  'sub-mit074',
  'sub-mit076',
  'sub-mit079',
  'sub-mit080',
  'sub-mit081',
  'sub-mit082',
  'sub-mit096',
  'sub-mit097',
  'sub-mit099',
  'sub-mit104',
  'sub-mit106',
  'sub-mit107',
  'sub-mit108',
  'sub-mit111',
  'sub-mit113',
  'sub-mit114',
  'sub-mit116',
  'sub-mit117',
  'sub-mit121',
  'sub-mit122',
  'sub-mit123',
  'sub-mitb2017007',
] as const

// Verified EGI HydroCel 128-ch + PNS montage indices from ds003751 .set MAT v5 chanlocs:
// Left 6: F3=E24(23), F7=E33(32), C3=E36(35), T7=E45(44), P3=E52(51), O1=E70(69)
// Right 6: F4=E124(123), F8=E122(121), C4=E104(103), T8=E108(107), P4=E92(91), O2=E83(82)
// Ref: Cz=E129(128), Peripheral: ECG(129), EMG(130), EMG_2(131)
const DS003751_SCALP_12_NAMES = [
  'F3',
  'F7',
  'C3',
  'T7',
  'P3',
  'O1',
  'F4',
  'F8',
  'C4',
  'T8',
  'P4',
  'O2',
] as const

const DS003751_SCALP_12_EGI = [
  'E24',
  'E33',
  'E36',
  'E45',
  'E52',
  'E70',
  'E124',
  'E122',
  'E104',
  'E108',
  'E92',
  'E83',
] as const

const DS003751_SCALP_12_IDX = [23, 32, 35, 44, 51, 69, 123, 121, 103, 107, 91, 82] as const
const DS003751_CZ_IDX = 128
const DS003751_EMG1_IDX = 130
const DS003751_EMG2_IDX = 131
const DS003751_NBCHAN = 132
const DS003751_SR = 250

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

async function fetchS3HeadSize(url: string): Promise<number | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { method: 'HEAD' })
      if (res.status === 404 || res.status === 403) return null
      if (!res.ok) throw new Error(`HTTP ${res.status} HEAD ${url}`)
      const cl = res.headers.get('content-length')
      return cl ? Number(cl) : null
    } catch (err) {
      if (attempt === 3) throw err
      await new Promise((r) => setTimeout(r, attempt * 1000))
    }
  }
  return null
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
// Deterministic Zero-Dependency Radix-2 FFT, Bandpass, Welch PSD, Cholesky, Jacobi Eig & LZ76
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

interface WelchResult {
  readonly delta: number
  readonly theta: number
  readonly alpha: number
  readonly beta: number
  readonly gamma: number
  readonly betaGamma14_45: number
  readonly broadband: number
  readonly hSpecNorm: number
}

function welchPsdAndEntropy(x: Float64Array, srHz: number, nfft = 512): WelchResult {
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

  // Normalized Shannon spectral entropy across [1, 45] Hz bins
  let specTot = 0
  let nBins = 0
  for (let k = 0; k <= half; k++) {
    const f = k * df
    if (f >= 1.0 && f <= 45.0) {
      specTot += psd[k]!
      nBins++
    }
  }
  let hSpec = 0
  if (specTot > 1e-18 && nBins > 1) {
    for (let k = 0; k <= half; k++) {
      const f = k * df
      if (f >= 1.0 && f <= 45.0) {
        const p = psd[k]! / specTot
        if (p > 1e-18) hSpec -= p * Math.log(p)
      }
    }
    hSpec /= Math.log(nBins)
  }

  return {
    delta: integrate(1, 4, false),
    theta: integrate(4, 8, false),
    alpha: integrate(8, 13, false),
    beta: integrate(13, 30, false),
    gamma: integrate(30, 45, true),
    betaGamma14_45: integrate(14, 45, true),
    broadband: integrate(1, 45, true),
    hSpecNorm: hSpec,
  }
}

// Exact deterministic LZ76 complexity normalized by L / log2(L) on one binary median-thresholded
// block (standard EEG Schartner et al. 2015 / Lempel-Ziv 1976 convention).
function lempelZiv76SingleBlock(block: Float64Array): number {
  const n = block.length
  if (n < 8) return 0
  const sorted = Array.from(block).sort((a, b) => a - b)
  const med = sorted[n >> 1]!
  const bits = new Uint8Array(n)
  for (let i = 0; i < n; i++) bits[i] = block[i]! >= med ? 1 : 0

  // Exact LZ76 exhaustive-history parsing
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
  const bNorm = n / Math.log2(n)
  return c / bNorm
}

// Non-overlapping full-epoch block-averaged LZ76 complexity (averages across all complete
// blockLen-sample blocks covering the epoch, e.g., 7 x 2,000 = 14,000 samples = 56 s = 93.3% of
// a 60 s epoch at 250 Hz, matching the full-epoch Welch PSD and covariance windows).
function lempelZiv76BlockAveraged(
  x: Float64Array,
  blockLen = 2000,
): { readonly meanLzc: number; readonly blockCount: number; readonly coveredSamples: number } {
  const nBlocks = Math.floor(x.length / blockLen)
  if (nBlocks <= 0) {
    return {
      meanLzc: lempelZiv76SingleBlock(x),
      blockCount: 1,
      coveredSamples: x.length,
    }
  }
  let acc = 0
  for (let b = 0; b < nBlocks; b++) {
    acc += lempelZiv76SingleBlock(x.subarray(b * blockLen, (b + 1) * blockLen))
  }
  return {
    meanLzc: acc / nBlocks,
    blockCount: nBlocks,
    coveredSamples: nBlocks * blockLen,
  }
}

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

function computeSpdCorrelation(channels: readonly Float64Array[]): {
  readonly varUv2: number[]
  readonly corr: number[][]
  readonly ridgeApplied: number
  readonly minCholeskyDiag: number
} {
  const c = channels.length
  const n = channels[0]!.length
  const means = new Float64Array(c)
  const stds = new Float64Array(c)
  const varUv2: number[] = []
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
    varUv2.push(v)
    stds[i] = Math.sqrt(Math.max(v, 1e-18))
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
      const r = Math.max(-0.999999, Math.min(0.999999, cov / (si * sj)))
      corr[i]![j] = r
      corr[j]![i] = r
    }
  }

  let ridgeApplied = 0
  let minDiag = choleskyMinDiag(corr)
  const ridges = [1e-6, 1e-5, 1e-4, 1e-3, 1e-2]
  for (const eps of ridges) {
    if (minDiag !== null && minDiag > 1e-6) break
    ridgeApplied = eps
    for (let i = 0; i < c; i++) {
      for (let j = 0; j < c; j++) {
        if (i !== j) corr[i]![j] = corr[i]![j]! * (1.0 - eps)
      }
    }
    minDiag = choleskyMinDiag(corr)
  }
  if (minDiag === null) {
    throw new Error('Correlation matrix failed SPD Cholesky even after ridge regularization')
  }
  return { varUv2, corr, ridgeApplied, minCholeskyDiag: minDiag }
}

function jacobiEigenvalues(corr: readonly (readonly number[])[]): number[] {
  const n = corr.length
  const A = corr.map((row) => Float64Array.from(row))
  const maxIter = Math.max(2000, n * n * 10)
  for (let it = 0; it < maxIter; it++) {
    let maxVal = 0
    let p = 0
    let q = 1
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const av = Math.abs(A[i]![j]!)
        if (av > maxVal) {
          maxVal = av
          p = i
          q = j
        }
      }
    }
    if (maxVal < 1e-13) break
    const app = A[p]![p]!
    const aqq = A[q]![q]!
    const apq = A[p]![q]!
    const tau = (aqq - app) / (2.0 * apq)
    const t = (tau >= 0 ? 1.0 : -1.0) / (Math.abs(tau) + Math.sqrt(1.0 + tau * tau))
    const c = 1.0 / Math.sqrt(1.0 + t * t)
    const s = t * c
    for (let i = 0; i < n; i++) {
      if (i !== p && i !== q) {
        const aip = A[i]![p]!
        const aiq = A[i]![q]!
        const nip = c * aip - s * aiq
        const niq = s * aip + c * aiq
        A[i]![p] = nip
        A[p]![i] = nip
        A[i]![q] = niq
        A[q]![i] = niq
      }
    }
    A[p]![p] = app - t * apq
    A[q]![q] = aqq + t * apq
    A[p]![q] = 0
    A[q]![p] = 0
  }
  return Array.from({ length: n }, (_, i) => Math.max(0, A[i]![i]!)).sort((a, b) => b - a)
}

function spectralRankSummary(corr: readonly (readonly number[])[]): {
  readonly hEig: number
  readonly hEigNorm: number
  readonly dEff: number
} {
  const n = corr.length
  if (n <= 1) return { hEig: 0, hEigNorm: 0, dEff: 1 }
  const eigs = jacobiEigenvalues(corr)
  let tot = 0
  for (const e of eigs) tot += e
  let h = 0
  for (const e of eigs) {
    const p = e / tot
    if (p > 1e-15) h -= p * Math.log(p)
  }
  return {
    hEig: h,
    hEigNorm: h / Math.log(n),
    dEff: Math.exp(h),
  }
}

// =================================================================================================
// EDF Header Parser (ds004541)
// =================================================================================================

interface EdfHeader {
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
  const headerBytes = parseInt(ascii(184, 8), 10)
  const numRecords = parseInt(ascii(236, 8), 10)
  const recDurSec = parseFloat(ascii(244, 8))
  const ns = parseInt(ascii(252, 4), 10)
  if (buf.length < headerBytes) {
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

function decodeEdfChannelDecimated4x(
  dataBuf: Buffer,
  hdr: EdfHeader,
  chIdx: number,
  nRec: number,
): Float64Array {
  const nSampCh = hdr.nSamp[chIdx]!
  const chOff = hdr.chByteOffset[chIdx]!
  const gain = (hdr.physMax[chIdx]! - hdr.physMin[chIdx]!) / (hdr.digMax[chIdx]! - hdr.digMin[chIdx]!)
  const offset = hdr.physMin[chIdx]! - gain * hdr.digMin[chIdx]!
  const outLen = (nRec * nSampCh) >> 2
  const out = new Float64Array(outLen)
  let di = 0
  for (let r = 0; r < nRec; r++) {
    const rb = r * hdr.recBytes + chOff
    for (let s = 0; s < nSampCh; s += 4) {
      let acc = 0
      for (let q = 0; q < 4; q++) {
        acc += dataBuf.readInt16LE(rb + (s + q) * 2) * gain + offset
      }
      out[di++] = acc * 0.25
    }
  }
  return out
}

// =================================================================================================
// Minimal MAT v5 Verification Parser for ds003751 .set Channel Check
// =================================================================================================

function verifyDs003751SetChanlocs(buf: Buffer): {
  readonly nbchan: number
  readonly pnts: number
  readonly srate: number
  readonly verifiedLabels: readonly string[]
} {
  const MI_INT8 = 1
  const MI_UINT8 = 2
  const MI_INT16 = 3
  const MI_UINT16 = 4
  const MI_INT32 = 5
  const MI_UINT32 = 6
  const MI_SINGLE = 7
  const MI_DOUBLE = 9
  const MI_MATRIX = 14
  const MI_COMPRESSED = 15
  const MI_UTF16 = 17
  const MX_STRUCT = 2
  const MX_CHAR = 4
  const MX_DOUBLE = 6
  const MX_SINGLE = 7
  const MX_INT8 = 8
  const MX_UINT64 = 15

  const readTag = (b: Buffer, off: number) => {
    const w0 = b.readUInt32LE(off)
    const upper = (w0 >>> 16) & 0xffff
    if (upper !== 0) return { dtype: w0 & 0xffff, nbytes: upper, dataOff: off + 4, nextOff: off + 8 }
    const nbytes = b.readUInt32LE(off + 4)
    return { dtype: w0, nbytes, dataOff: off + 8, nextOff: off + 8 + ((nbytes + 7) & ~7) }
  }
  const readNum = (b: Buffer, off: number, dtype: number, nbytes: number): number[] => {
    const out: number[] = []
    if (dtype === MI_DOUBLE) for (let i = 0; i < nbytes; i += 8) out.push(b.readDoubleLE(off + i))
    else if (dtype === MI_SINGLE) for (let i = 0; i < nbytes; i += 4) out.push(b.readFloatLE(off + i))
    else if (dtype === MI_INT32) for (let i = 0; i < nbytes; i += 4) out.push(b.readInt32LE(off + i))
    else if (dtype === MI_UINT32) for (let i = 0; i < nbytes; i += 4) out.push(b.readUInt32LE(off + i))
    else if (dtype === MI_INT16) for (let i = 0; i < nbytes; i += 2) out.push(b.readInt16LE(off + i))
    else if (dtype === MI_UINT16) for (let i = 0; i < nbytes; i += 2) out.push(b.readUInt16LE(off + i))
    else if (dtype === MI_UINT8) for (let i = 0; i < nbytes; i++) out.push(b[off + i]!)
    else if (dtype === MI_INT8) for (let i = 0; i < nbytes; i++) out.push(b.readInt8(off + i))
    return out
  }
  const parseMatrix = (b: Buffer, off: number, end: number, depth: number): { name: string; value: unknown } => {
    const tFlags = readTag(b, off)
    const classType = b.readUInt32LE(tFlags.dataOff) & 0xff
    const tDims = readTag(b, tFlags.nextOff)
    const dims = readNum(b, tDims.dataOff, tDims.dtype, tDims.nbytes)
    const tName = readTag(b, tDims.nextOff)
    const name = b.subarray(tName.dataOff, tName.dataOff + tName.nbytes).toString('utf8').replace(/\0+$/, '')
    let cur = tName.nextOff
    let value: unknown = null
    if (classType === MX_CHAR && cur < end) {
      const tStr = readTag(b, cur)
      if (tStr.dtype === MI_UTF16 || tStr.dtype === MI_UINT16) {
        let s = ''
        for (let i = 0; i + 1 < tStr.nbytes; i += 2) s += String.fromCharCode(b.readUInt16LE(tStr.dataOff + i))
        value = s
      } else {
        value = b.subarray(tStr.dataOff, tStr.dataOff + tStr.nbytes).toString('utf8')
      }
    } else if (
      (classType === MX_DOUBLE ||
        classType === MX_SINGLE ||
        (classType >= MX_INT8 && classType <= MX_UINT64)) &&
      cur < end
    ) {
      const tVal = readTag(b, cur)
      const arr = readNum(b, tVal.dataOff, tVal.dtype, Math.min(tVal.nbytes, 32))
      value = arr.length === 1 ? arr[0] : arr
    } else if (classType === MX_STRUCT) {
      const tFlen = readTag(b, cur)
      const fieldLen = b.readInt32LE(tFlen.dataOff)
      const tFnames = readTag(b, tFlen.nextOff)
      const nFields = Math.floor(tFnames.nbytes / fieldLen)
      const fieldNames: string[] = []
      for (let i = 0; i < nFields; i++) {
        fieldNames.push(
          b
            .subarray(tFnames.dataOff + i * fieldLen, tFnames.dataOff + (i + 1) * fieldLen)
            .toString('utf8')
            .replace(/\0.*$/, ''),
        )
      }
      cur = tFnames.nextOff
      const nElems = dims.reduce((a, x) => a * x, 1)
      if (depth <= 2 && nElems <= 200) {
        const recs: Record<string, unknown>[] = []
        for (let e = 0; e < nElems; e++) {
          const rec: Record<string, unknown> = {}
          for (const fn of fieldNames) {
            if (cur >= end) break
            const tEl = readTag(b, cur)
            if (tEl.dtype === MI_MATRIX) {
              rec[fn] = parseMatrix(b, tEl.dataOff, tEl.dataOff + tEl.nbytes, depth + 1).value
            }
            cur = tEl.nextOff
          }
          recs.push(rec)
        }
        value = nElems === 1 ? recs[0] : recs
      }
    }
    return { name, value }
  }

  let off = 128
  let eegStruct: Record<string, unknown> | null = null
  while (off + 8 <= buf.length) {
    const tag = readTag(buf, off)
    if (tag.dtype === MI_COMPRESSED) {
      const raw = inflateSync(buf.subarray(tag.dataOff, tag.dataOff + tag.nbytes))
      const inner = readTag(raw, 0)
      if (inner.dtype === MI_MATRIX) {
        const n = parseMatrix(raw, inner.dataOff, inner.dataOff + inner.nbytes, 0)
        if (n.name === 'EEG' && typeof n.value === 'object' && n.value !== null) {
          eegStruct = n.value as Record<string, unknown>
        }
      }
      off = tag.dataOff + tag.nbytes
    } else if (tag.dtype === MI_MATRIX) {
      const n = parseMatrix(buf, tag.dataOff, tag.dataOff + tag.nbytes, 0)
      if (n.name === 'EEG' && typeof n.value === 'object' && n.value !== null) {
        eegStruct = n.value as Record<string, unknown>
      }
      off = tag.nextOff
    } else {
      off = tag.nextOff
    }
  }
  if (!eegStruct) throw new Error('Failed to parse EEG struct from .set MAT v5 file')
  const chanlocs = eegStruct['chanlocs'] as Record<string, unknown>[]
  const labels = chanlocs.map((c) => String(c['labels'] ?? ''))
  return {
    nbchan: Number(eegStruct['nbchan']),
    pnts: Number(eegStruct['pnts']),
    srate: Number(eegStruct['srate']),
    verifiedLabels: labels,
  }
}

// =================================================================================================
// Cohort A Extraction: OpenNeuro ds004541 Clinical Surgical General Anesthesia
// =================================================================================================

interface Ds004541StateSummary {
  readonly state: 'baseline' | 'loc' | 'roc'
  readonly window_sec: readonly [number, number]
  readonly byte_range: string
  readonly edf_slice_sha256: string
  readonly raw_bytes: number
  readonly samples_decimated: number
  readonly lzc_block_count: number
  readonly lzc_covered_sec: number
  readonly clean_car_channel_count: number
  readonly ridge_applied: number
  readonly min_cholesky_diag: number
  readonly ridge_applied_car: number
  readonly min_cholesky_diag_car: number
  readonly bandpower_12ch_mean_uv2: {
    readonly delta_1_4hz: number
    readonly theta_4_8hz: number
    readonly alpha_8_13hz: number
    readonly beta_13_30hz: number
    readonly gamma_30_45hz: number
    readonly broadband_1_45hz: number
    readonly delta_to_alpha_ratio: number
    readonly log_delta_to_alpha: number
  }
  readonly h_spec_norm_12ch_uni: number
  readonly h_spec_norm_12ch_car: number
  readonly lzc_norm_12ch_uni: number
  readonly lzc_norm_12ch_car: number
  readonly var_uv2: readonly number[]
  readonly var_uv2_car: readonly number[]
  readonly corr_ut: readonly number[]
  readonly corr_car_ut: readonly number[]
  readonly good_tsv_primary: {
    readonly channel_count: number
    readonly ridge_applied: number
    readonly min_cholesky_diag: number
    readonly delta_1_4hz_uv2: number
    readonly theta_4_8hz_uv2: number
    readonly alpha_8_13hz_uv2: number
    readonly beta_13_30hz_uv2: number
    readonly gamma_30_45hz_uv2: number
    readonly broadband_1_45hz_uv2: number
    readonly log_delta_to_alpha: number
    readonly h_spec_norm: number
    readonly h_spec_norm_car: number
    readonly lzc_norm: number
    readonly lzc_norm_car: number
    readonly d_eff: number
    readonly h_eig_norm: number
    readonly corr_ut: readonly number[]
  }
}

async function extractDs004541() {
  console.log('\n[1/2] Extracting OpenNeuro ds004541 (Clinical Surgical General Anesthesia)...')
  const dsDesc = await fetchCachedBuffer(
    `${S3_BASE}/ds004541/dataset_description.json`,
    resolve(RAW_ROOT, 'ds004541/dataset_description.json'),
  )
  const partTsv = await fetchCachedBuffer(
    `${S3_BASE}/ds004541/participants.tsv`,
    resolve(RAW_ROOT, 'ds004541/participants.tsv'),
  )

  const exclusions: { readonly subject_id: string; readonly reason: string }[] = []
  const subjects: unknown[] = []
  let common12BadSlotCount = 0
  let common12TotalSlotCount = 0
  const explicitBaselineEventSubjects: string[] = []
  const preInductionFallbackSubjects: string[] = []

  for (const sub of DS004541_SUBJECTS) {
    const ses = 'ses-01'
    const baseKey = `ds004541/${sub}/${ses}/eeg/${sub}_${ses}_task-anesthesia`
    const evObj = await fetchCachedBuffer(
      `${S3_BASE}/${baseKey}_events.tsv`,
      resolve(RAW_ROOT, `${baseKey}_events.tsv`),
    )
    const chObj = await fetchCachedBuffer(
      `${S3_BASE}/${baseKey}_channels.tsv`,
      resolve(RAW_ROOT, `${baseKey}_channels.tsv`),
    )

    const evRows = evObj.buf
      .toString('utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((l) => l.split('\t'))
    const findEv = (name: string): number | null => {
      const hit = evRows.find((c) => (c[2] ?? '').trim().toLowerCase() === name)
      return hit ? parseFloat(hit[0]!) : null
    }
    const tBaseEv = findEv('baseline')
    const tStartEv = findEv('start')
    const tLocEv = findEv('loc')
    const tRocEv = findEv('roc')

    if (tLocEv === null || tRocEv === null || tStartEv === null) {
      exclusions.push({
        subject_id: sub,
        reason:
          'missing clinical loc and roc events in events.tsv across both ses-01 and ses-02 (only pre-induction through tetanic/1 logged)',
      })
      console.log(`  [EXCL] ${sub}: missing loc/roc events`)
      continue
    }

    const hdrObj = await fetchCachedBuffer(
      `${S3_BASE}/${baseKey}_eeg.edf`,
      resolve(RAW_ROOT, `${baseKey}_edf_hdr.bin`),
      { start: 0, end: 18175 },
    )
    const hdr = parseEdfHeader(hdrObj.buf)
    const totalSec = hdr.numRecords * hdr.recDurSec

    // Pre-specified 60 s windows:
    // baseline: [baseline + 20, baseline + 80] if explicit baseline ends >= 30 s before start, else [start - 180, start - 120]
    const useExplicitBaseline = tBaseEv !== null && tBaseEv + 80 <= tStartEv - 30
    const baselineWindowSource: 'explicit_baseline_event' | 'pre_induction_fallback_180_to_120s' =
      useExplicitBaseline ? 'explicit_baseline_event' : 'pre_induction_fallback_180_to_120s'
    if (useExplicitBaseline) {
      explicitBaselineEventSubjects.push(sub)
    } else {
      preInductionFallbackSubjects.push(sub)
    }
    const baseStart = useExplicitBaseline
      ? Math.floor(tBaseEv! + 20)
      : Math.max(0, Math.floor(tStartEv - 180))
    const locStart = Math.floor(tLocEv + 5)
    const rocStart = Math.min(Math.floor(totalSec - 61), Math.floor(tRocEv + 10))

    // Parse channels.tsv status=good EEG channels
    const chRows = chObj.buf
      .toString('utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((l) => l.split('\t'))
    const goodTsvLabels = chRows
      .filter((c) => (c[1] ?? '').trim() === 'EEG' && (c[7] ?? '').trim().toLowerCase() === 'good')
      .map((c) => (c[0] ?? '').trim())
      .filter((name) => hdr.labels.includes(name))
    const goodTsvSet = new Set(goodTsvLabels)
    const common12BadCount = DS004541_COMMON_12.filter((name) => !goodTsvSet.has(name)).length
    common12BadSlotCount += common12BadCount
    common12TotalSlotCount += DS004541_COMMON_12.length

    const goodTsvLeftIndices: number[] = []
    const goodTsvMidlineIndices: number[] = []
    const goodTsvRightIndices: number[] = []
    for (let i = 0; i < goodTsvLabels.length; i++) {
      const lbl = goodTsvLabels[i]!
      if (/z$/i.test(lbl)) {
        goodTsvMidlineIndices.push(i)
      } else if (/[13579]$/.test(lbl)) {
        goodTsvLeftIndices.push(i)
      } else if (/[24680]$/.test(lbl)) {
        goodTsvRightIndices.push(i)
      }
    }

    // Map indices for all 62 scalp channels (indices 0..61 in ds004541 EDF)
    const scalpIndices: number[] = []
    for (let i = 0; i < 62; i++) scalpIndices.push(i)
    const common12Indices = DS004541_COMMON_12.map((name) => {
      const idx = hdr.labels.indexOf(name)
      if (idx < 0) throw new Error(`Missing common channel ${name} in ${sub}`)
      return idx
    })
    const goodTsvIndices = goodTsvLabels.map((name) => hdr.labels.indexOf(name))

    const winSpecs: readonly { readonly state: 'baseline' | 'loc' | 'roc'; readonly t0: number }[] = [
      { state: 'baseline', t0: baseStart },
      { state: 'loc', t0: locStart },
      { state: 'roc', t0: rocStart },
    ]

    // First decode and bandpass all 62 scalp channels for all 3 windows so clean CAR set is
    // identical across baseline, loc, and roc within the same patient!
    const rawSlices: {
      readonly state: 'baseline' | 'loc' | 'roc'
      readonly t0: number
      readonly t1: number
      readonly byteRange: string
      readonly sha256: string
      readonly rawBytes: number
      readonly bpAll62: Map<number, Float64Array>
      readonly stdAll62: Map<number, number>
    }[] = []

    for (const ws of winSpecs) {
      const startRec = Math.floor(ws.t0 / hdr.recDurSec)
      const nRec = Math.round(60 / hdr.recDurSec)
      const byteStart = hdr.headerBytes + startRec * hdr.recBytes
      const byteEnd = byteStart + nRec * hdr.recBytes - 1
      const sliceObj = await fetchCachedBuffer(
        `${S3_BASE}/${baseKey}_eeg.edf`,
        resolve(RAW_ROOT, `${baseKey}_${ws.state}.bin`),
        { start: byteStart, end: byteEnd },
      )
      const bpAll62 = new Map<number, Float64Array>()
      const stdAll62 = new Map<number, number>()
      for (const cIdx of scalpIndices) {
        const dec = decodeEdfChannelDecimated4x(sliceObj.buf, hdr, cIdx, nRec)
        const bp = symmetricFftBandpass(dec, 250, 1.0, 45.0, 0.5)
        let s2 = 0
        for (let t = 0; t < bp.length; t++) s2 += bp[t]! * bp[t]!
        bpAll62.set(cIdx, bp)
        stdAll62.set(cIdx, Math.sqrt(s2 / bp.length))
      }
      rawSlices.push({
        state: ws.state,
        t0: startRec * hdr.recDurSec,
        t1: (startRec + nRec) * hdr.recDurSec,
        byteRange: `bytes=${byteStart}-${byteEnd}`,
        sha256: sliceObj.sha256,
        rawBytes: sliceObj.bytes,
        bpAll62,
        stdAll62,
      })
    }

    // Condition-blind clean-scalp CAR channel set: all scalp channels (0..61) with
    // 0.5 < bp_std < 200 uV across ALL THREE states within this patient.
    const cleanCarIndices = scalpIndices.filter((cIdx) =>
      rawSlices.every((rs) => {
        const sd = rs.stdAll62.get(cIdx) ?? 0
        return sd > 0.5 && sd < 200.0
      }),
    )
    for (const cIdx of common12Indices) {
      if (!cleanCarIndices.includes(cIdx)) {
        throw new Error(`Common channel ${hdr.labels[cIdx]} failed clean QA in ${sub}`)
      }
    }

    const stateOut: Record<string, Ds004541StateSummary> = {}
    for (const rs of rawSlices) {
      const nSamp = rs.bpAll62.get(common12Indices[0]!)!.length
      // Compute clean-scalp global CAR average trace
      const carMean = new Float64Array(nSamp)
      const invCar = 1.0 / cleanCarIndices.length
      for (const cIdx of cleanCarIndices) {
        const sig = rs.bpAll62.get(cIdx)!
        for (let t = 0; t < nSamp; t++) carMean[t] = carMean[t]! + sig[t]! * invCar
      }

      const sig12Uni = common12Indices.map((cIdx) => rs.bpAll62.get(cIdx)!)
      const sig12Car = sig12Uni.map((sig) => {
        const out = new Float64Array(nSamp)
        for (let t = 0; t < nSamp; t++) out[t] = sig[t]! - carMean[t]!
        return out
      })

      const spdUni = computeSpdCorrelation(sig12Uni)
      const spdCar = computeSpdCorrelation(sig12Car)

      let dSum = 0
      let tSum = 0
      let aSum = 0
      let bSum = 0
      let gSum = 0
      let brSum = 0
      let hUniSum = 0
      let hCarSum = 0
      let lzcUniSum = 0
      let lzcCarSum = 0
      let lzcBlocks = 0
      let lzcCoveredSamp = 0
      for (let i = 0; i < 12; i++) {
        const wu = welchPsdAndEntropy(sig12Uni[i]!, 250, 512)
        const wc = welchPsdAndEntropy(sig12Car[i]!, 250, 512)
        dSum += wu.delta
        tSum += wu.theta
        aSum += wu.alpha
        bSum += wu.beta
        gSum += wu.gamma
        brSum += wu.broadband
        hUniSum += wu.hSpecNorm
        hCarSum += wc.hSpecNorm
        const lu = lempelZiv76BlockAveraged(sig12Uni[i]!, 2000)
        const lc = lempelZiv76BlockAveraged(sig12Car[i]!, 2000)
        lzcUniSum += lu.meanLzc
        lzcCarSum += lc.meanLzc
        lzcBlocks = lu.blockCount
        lzcCoveredSamp = lu.coveredSamples
      }
      const dMean = dSum / 12
      const aMean = aSum / 12
      const daRatio = dMean / Math.max(aMean, 1e-12)

      // Primary clean montage: strict BIDS channels.tsv status=good EEG channels
      const goodSigs = goodTsvIndices.map((cIdx) => rs.bpAll62.get(cIdx)!)
      const goodSigsCar = goodSigs.map((sig) => {
        const out = new Float64Array(nSamp)
        for (let t = 0; t < nSamp; t++) out[t] = sig[t]! - carMean[t]!
        return out
      })
      const goodSpd = computeSpdCorrelation(goodSigs)
      const goodSpec = spectralRankSummary(goodSpd.corr)
      let gdSum = 0
      let gtSum = 0
      let gaSum = 0
      let gbSum = 0
      let ggSum = 0
      let gbrSum = 0
      let ghSum = 0
      let ghCarSum = 0
      let glzcSum = 0
      let glzcCarSum = 0
      for (let i = 0; i < goodSigs.length; i++) {
        const wu = welchPsdAndEntropy(goodSigs[i]!, 250, 512)
        const wc = welchPsdAndEntropy(goodSigsCar[i]!, 250, 512)
        gdSum += wu.delta
        gtSum += wu.theta
        gaSum += wu.alpha
        gbSum += wu.beta
        ggSum += wu.gamma
        gbrSum += wu.broadband
        ghSum += wu.hSpecNorm
        ghCarSum += wc.hSpecNorm
        glzcSum += lempelZiv76BlockAveraged(goodSigs[i]!, 2000).meanLzc
        glzcCarSum += lempelZiv76BlockAveraged(goodSigsCar[i]!, 2000).meanLzc
      }
      const gk = goodSigs.length
      const gdMean = gdSum / gk
      const gaMean = gaSum / gk

      stateOut[rs.state] = {
        state: rs.state,
        window_sec: [roundTo(rs.t0, 2), roundTo(rs.t1, 2)],
        byte_range: rs.byteRange,
        edf_slice_sha256: rs.sha256,
        raw_bytes: rs.rawBytes,
        samples_decimated: nSamp,
        lzc_block_count: lzcBlocks,
        lzc_covered_sec: roundTo(lzcCoveredSamp / 250.0, 2),
        clean_car_channel_count: cleanCarIndices.length,
        ridge_applied: spdUni.ridgeApplied,
        min_cholesky_diag: roundTo(spdUni.minCholeskyDiag, 6),
        ridge_applied_car: spdCar.ridgeApplied,
        min_cholesky_diag_car: roundTo(spdCar.minCholeskyDiag, 6),
        bandpower_12ch_mean_uv2: {
          delta_1_4hz: roundTo(dMean, 4),
          theta_4_8hz: roundTo(tSum / 12, 4),
          alpha_8_13hz: roundTo(aMean, 4),
          beta_13_30hz: roundTo(bSum / 12, 4),
          gamma_30_45hz: roundTo(gSum / 12, 4),
          broadband_1_45hz: roundTo(brSum / 12, 4),
          delta_to_alpha_ratio: roundTo(daRatio, 5),
          log_delta_to_alpha: roundTo(Math.log(daRatio), 5),
        },
        h_spec_norm_12ch_uni: roundTo(hUniSum / 12, 6),
        h_spec_norm_12ch_car: roundTo(hCarSum / 12, 6),
        lzc_norm_12ch_uni: roundTo(lzcUniSum / 12, 6),
        lzc_norm_12ch_car: roundTo(lzcCarSum / 12, 6),
        var_uv2: spdUni.varUv2.map((v) => roundTo(v, 4)),
        var_uv2_car: spdCar.varUv2.map((v) => roundTo(v, 4)),
        corr_ut: packStrictUpperTri(spdUni.corr, 6),
        corr_car_ut: packStrictUpperTri(spdCar.corr, 6),
        good_tsv_primary: {
          channel_count: gk,
          ridge_applied: goodSpd.ridgeApplied,
          min_cholesky_diag: roundTo(goodSpd.minCholeskyDiag, 6),
          delta_1_4hz_uv2: roundTo(gdMean, 4),
          theta_4_8hz_uv2: roundTo(gtSum / gk, 4),
          alpha_8_13hz_uv2: roundTo(gaMean, 4),
          beta_13_30hz_uv2: roundTo(gbSum / gk, 4),
          gamma_30_45hz_uv2: roundTo(ggSum / gk, 4),
          broadband_1_45hz_uv2: roundTo(gbrSum / gk, 4),
          log_delta_to_alpha: roundTo(Math.log(gdMean / Math.max(gaMean, 1e-12)), 5),
          h_spec_norm: roundTo(ghSum / gk, 6),
          h_spec_norm_car: roundTo(ghCarSum / gk, 6),
          lzc_norm: roundTo(glzcSum / gk, 6),
          lzc_norm_car: roundTo(glzcCarSum / gk, 6),
          d_eff: roundTo(goodSpec.dEff, 6),
          h_eig_norm: roundTo(goodSpec.hEigNorm, 6),
          corr_ut: packStrictUpperTri(goodSpd.corr, 6),
        },
      }
    }

    const b = stateOut['baseline']!
    const l = stateOut['loc']!
    const r = stateOut['roc']!
    console.log(
      `  [OK] ${sub} (tsvGood=${goodTsvLabels.length}ch, common12Bad=${common12BadCount}/12, base=${baselineWindowSource}): goodLZC ${b.good_tsv_primary.lzc_norm.toFixed(3)} -> ${l.good_tsv_primary.lzc_norm.toFixed(3)} -> ${r.good_tsv_primary.lzc_norm.toFixed(3)} | goodHeigNorm ${b.good_tsv_primary.h_eig_norm.toFixed(3)} -> ${l.good_tsv_primary.h_eig_norm.toFixed(3)} -> ${r.good_tsv_primary.h_eig_norm.toFixed(3)}`,
    )

    subjects.push({
      subject_id: sub,
      session: ses,
      events_sha256: evObj.sha256,
      channels_sha256: chObj.sha256,
      edf_header_sha256: hdrObj.sha256,
      recording_duration_sec: roundTo(totalSec, 2),
      baseline_window_source: baselineWindowSource,
      event_onsets_sec: {
        baseline_event: tBaseEv !== null ? roundTo(tBaseEv, 3) : null,
        induction_start: roundTo(tStartEv, 3),
        loc: roundTo(tLocEv, 3),
        roc: roundTo(tRocEv, 3),
      },
      clean_car_channel_count: cleanCarIndices.length,
      common_12_bad_count: common12BadCount,
      good_tsv_channels: goodTsvLabels,
      good_tsv_left_indices: goodTsvLeftIndices,
      good_tsv_midline_indices: goodTsvMidlineIndices,
      good_tsv_right_indices: goodTsvRightIndices,
      baseline: b,
      loc: l,
      roc: r,
    })
  }

  return {
    schema: 'vibe-open-human-clinical-anesthesia-v2',
    dataset_id: 'ds004541',
    doi: 'doi:10.18112/openneuro.ds004541.v1.0.0',
    license: 'CC0',
    citation:
      'Saini Ferron, C., Vargas Gonzalez, G., & Valle Araya, C. (Pontificia Universidad Catolica de Chile), Multimodal EEG-fNIRS data from patients undergoing general anesthesia, OpenNeuro ds004541 v1.0.0',
    s3_base_url: `${S3_BASE}/ds004541/`,
    dataset_description_sha256: dsDesc.sha256,
    participants_tsv_sha256: partTsv.sha256,
    selection_protocol:
      'All surgical patients in OpenNeuro ds004541 participants.tsv (N=8 total) possessing complete 3-state clinical anesthesia trajectories (pre-induction awake baseline, loss of consciousness loc, and recovery of consciousness roc). sub-11 is objectively excluded because neither ses-01 nor ses-02 logs loc or roc events.',
    exclusions,
    primary_montage: 'good_tsv_primary',
    common_12_bad_slot_count: common12BadSlotCount,
    common_12_total_slot_count: common12TotalSlotCount,
    common_12_bad_slot_fraction: roundTo(common12BadSlotCount / Math.max(1, common12TotalSlotCount), 6),
    explicit_baseline_event_subjects: explicitBaselineEventSubjects,
    pre_induction_fallback_subjects: preInductionFallbackSubjects,
    preprocessing: {
      raw_sr_hz: 1000,
      decimation: 'exact_4_sample_boxcar_1000hz_to_250hz',
      window_duration_sec: 60,
      window_rule:
        'baseline=[baseline+20,baseline+80]s when explicit baseline event ends >=30s before start (sub-02, sub-03, sub-10) else pre-induction fallback [start-180,start-120]s (sub-04, sub-07, sub-08, sub-09), loc=[loc+5,loc+65]s, roc=[roc+10,roc+70]s',
      filter: 'symmetric_fft_bandpass_1_45hz_mirror_padded_2s_hann_edge_0.5hz',
      psd_method: 'welch_hann_512_samples_50pct_overlap_half_open_adjacent_bands',
      lzc_method:
        'exact_lz76_binary_median_threshold_full_epoch_nonoverlapping_block_average_7x2000_samples_56s_of_60s',
      lzc_block_samples: 2000,
      lzc_block_sec: 8.0,
      lzc_block_count: 7,
      lzc_covered_sec: 56.0,
      lzc_epoch_sec: 60.0,
      car_reference:
        'condition_blind_clean_scalp_car_using_all_1_45hz_non_railed_scalp_channels_across_all_3_states',
      channel_qc_note:
        'Because simultaneous fNIRS optodes displace or degrade variable EEG sensors (marking 51/84 = 60.7% of common_12 patient-channel slots status=bad in BIDS channels.tsv), each patient strict BIDS status=good subset (good_tsv_primary) is promoted to the clean primary montage, with scale-invariant h_eig_norm = H_eig / ln(K) alongside the full common_12 secondary sensitivity.',
    },
    channels_12: [...DS004541_COMMON_12],
    hemisphere_left: [0, 1, 2, 3, 4],
    midline: [5, 6],
    hemisphere_right: [7, 8, 9, 10, 11],
    subject_count: subjects.length,
    subjects,
  }
}

// =================================================================================================
// Cohort C Extraction: OpenNeuro ds003751 DENS Affective Emotion EEG + EMG
// =================================================================================================

async function extractDs003751() {
  console.log('\n[2/2] Extracting OpenNeuro ds003751 (DENS Naturalistic Video Emotion)...')
  const dsDesc = await fetchCachedBuffer(
    `${S3_BASE}/ds003751/dataset_description.json`,
    resolve(RAW_ROOT, 'ds003751/dataset_description.json'),
  )
  const partTsv = await fetchCachedBuffer(
    `${S3_BASE}/ds003751/participants.tsv`,
    resolve(RAW_ROOT, 'ds003751/participants.tsv'),
  )

  // Verify exact channel indices from sub-mit003 .set MAT v5 header
  const refSet = await fetchCachedBuffer(
    `${S3_BASE}/ds003751/sub-mit003/eeg/sub-mit003_task-Emotion_eeg.set`,
    resolve(RAW_ROOT, 'ds003751/sub-mit003_task-Emotion_eeg.set'),
  )
  const setMeta = verifyDs003751SetChanlocs(refSet.buf)
  if (setMeta.nbchan !== DS003751_NBCHAN || setMeta.srate !== DS003751_SR) {
    throw new Error(`Unexpected ds003751 .set metadata: nbchan=${setMeta.nbchan}, srate=${setMeta.srate}`)
  }
  for (let i = 0; i < DS003751_SCALP_12_IDX.length; i++) {
    const actual = setMeta.verifiedLabels[DS003751_SCALP_12_IDX[i]!]
    if (actual !== DS003751_SCALP_12_EGI[i]) {
      throw new Error(`Chanloc mismatch at idx ${DS003751_SCALP_12_IDX[i]}: got ${actual}, expected ${DS003751_SCALP_12_EGI[i]}`)
    }
  }
  if (
    setMeta.verifiedLabels[DS003751_CZ_IDX] !== 'E129' ||
    setMeta.verifiedLabels[DS003751_EMG1_IDX] !== 'EMG' ||
    setMeta.verifiedLabels[DS003751_EMG2_IDX] !== 'EMG_2'
  ) {
    throw new Error('Unexpected reference/EMG labels in ds003751 .set chanlocs')
  }

  const exclusions: {
    readonly subject_id: string
    readonly fdt_bytes: number
    readonly expected_fdt_bytes: number
    readonly intact_trials: number
    readonly reason: string
  }[] = []
  const rejectedTrialsLog: {
    readonly subject_id: string
    readonly trial_idx: number
    readonly scalp_artifact_rejected: boolean
    readonly emg1_artifact_rejected: boolean
    readonly emg2_artifact_rejected: boolean
    readonly max_scalp_broadband_uv2: number
    readonly min_scalp_broadband_uv2: number
    readonly emg1_broadband_uv2: number
    readonly emg2_broadband_uv2: number
    readonly rejection_reason: string
  }[] = []
  const subjects: unknown[] = []
  let totalTrials = 0
  let totalCleanScalpTrials = 0
  let totalCleanEmg1Trials = 0
  let totalCleanEmg2Trials = 0
  let totalStemMatches = 0
  let totalStemPairs = 0
  let completeFdtCount = 0
  let ge6TrialCount = 0

  // Objective condition-blind trial-level engineering rail & flat-line gate matching ds005620 500 uV RMS rail
  const RAIL_POWER_MAX_UV2 = 250000.0
  const FLATLINE_POWER_MIN_UV2 = 1e-6

  // Pre-specified 20 s mid-clip window ([10, 30] s = 5,000 samples at 250 Hz) inside each 60.5 s film
  const TRIAL_OFFSET_SAMP = 10 * DS003751_SR
  const TRIAL_LEN_SAMP = 20 * DS003751_SR
  const BASE_OFFSET_SAMP = 2 * DS003751_SR
  const BASE_LEN_SAMP = 20 * DS003751_SR
  const FRAME_BYTES = DS003751_NBCHAN * 4

  for (const sub of DS003751_ALL_SUBJECTS) {
    const eegJsonUrl = `${S3_BASE}/ds003751/${sub}/eeg/${sub}_task-emotion_eeg.json`
    const evUrl = `${S3_BASE}/ds003751/${sub}/eeg/${sub}_task-emotion_events.tsv`
    const behUrl = `${S3_BASE}/ds003751/${sub}/beh/${sub}_task-Emotion_beh.tsv`
    const fdtUrl = `${S3_BASE}/ds003751/${sub}/eeg/${sub}_task-Emotion_eeg.fdt`

    const eegJsonObj = await fetchCachedBuffer(eegJsonUrl, resolve(RAW_ROOT, `ds003751/${sub}_eeg.json`))
    const eegMeta = JSON.parse(eegJsonObj.buf.toString('utf8')) as {
      readonly RecordingDuration: number
      readonly SamplingFrequency: number
    }
    const expectedPnts = Math.round(eegMeta.RecordingDuration * DS003751_SR) + 1
    const expectedFdtBytes = expectedPnts * FRAME_BYTES

    const fdtSize = (await fetchS3HeadSize(fdtUrl)) ?? 0
    const behSize = await fetchS3HeadSize(behUrl)
    if (behSize === null) {
      exclusions.push({
        subject_id: sub,
        fdt_bytes: fdtSize,
        expected_fdt_bytes: expectedFdtBytes,
        intact_trials: 0,
        reason: 'missing beh.tsv behavioral rating file on OpenNeuro S3',
      })
      continue
    }

    const evObj = await fetchCachedBuffer(evUrl, resolve(RAW_ROOT, `ds003751/${sub}_events.tsv`))
    const behObj = await fetchCachedBuffer(behUrl, resolve(RAW_ROOT, `ds003751/${sub}_beh.tsv`))

    const availSamples = Math.floor(fdtSize / FRAME_BYTES)
    const fdtComplete = fdtSize === expectedFdtBytes

    const evRows = evObj.buf
      .toString('utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((l) => l.split('\t'))
    const behRows = behObj.buf
      .toString('utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((l) => l.split('\t'))

    const baseRow = evRows.find((c) => (c[2] ?? '').trim() === 'base')
    const baseSamp = baseRow ? Math.round(parseFloat(baseRow[0]!)) : -1
    const stmRows = evRows.filter((c) => (c[2] ?? '').trim() === 'stm')

    // Match stm events to beh rows strictly by ordered index + verify stimulus stem equality
    const nPairs = Math.min(stmRows.length, behRows.length)
    const matchedTrials: {
      readonly trialIdx: number
      readonly onsetSamp: number
      readonly stimStem: string
      readonly stemMatched: boolean
      readonly valence: number
      readonly arousal: number
      readonly dominance: number
      readonly liking: number
    }[] = []

    for (let k = 0; k < nPairs; k++) {
      const evC = stmRows[k]!
      const behC = behRows[k]!
      const onsetSamp = Math.round(parseFloat(evC[0]!))
      const evStem = (evC[3] ?? '').replace(/_\d+$/, '').trim()
      const behStem = (behC[0] ?? '').replace(/\.(mp4|m4v|avi|mkv)$/i, '').trim()
      const valence = parseFloat(behC[1]!)
      const arousal = parseFloat(behC[2]!)
      const dominance = parseFloat(behC[3]!)
      const liking = parseFloat(behC[4]!)
      if (
        Number.isFinite(onsetSamp) &&
        Number.isFinite(valence) &&
        Number.isFinite(arousal) &&
        onsetSamp + TRIAL_OFFSET_SAMP + TRIAL_LEN_SAMP <= availSamples
      ) {
        matchedTrials.push({
          trialIdx: k + 1,
          onsetSamp,
          stimStem: behStem,
          stemMatched: evStem === behStem,
          valence,
          arousal,
          dominance: Number.isFinite(dominance) ? dominance : 5.0,
          liking: Number.isFinite(liking) ? liking : 3.0,
        })
      }
    }

    if (baseSamp < 0 || baseSamp + BASE_OFFSET_SAMP + BASE_LEN_SAMP > availSamples || matchedTrials.length < 4) {
      exclusions.push({
        subject_id: sub,
        fdt_bytes: fdtSize,
        expected_fdt_bytes: expectedFdtBytes,
        intact_trials: matchedTrials.length,
        reason:
          matchedTrials.length === 0
            ? 'upstream .fdt file truncated before first stimulus onset (0 usable epochs)'
            : `upstream .fdt file truncated leaving only ${matchedTrials.length} intact [10,30]s epochs (< 4 required for 3-parameter bivariate OLS)`,
      })
      continue
    }

    // Verify non-degenerate valence & arousal variance across intact trials
    const vMean = matchedTrials.reduce((a, t) => a + t.valence, 0) / matchedTrials.length
    const aMean = matchedTrials.reduce((a, t) => a + t.arousal, 0) / matchedTrials.length
    const vVar = matchedTrials.reduce((a, t) => a + (t.valence - vMean) ** 2, 0)
    const aVar = matchedTrials.reduce((a, t) => a + (t.arousal - aMean) ** 2, 0)
    if (vVar < 1e-6 || aVar < 1e-6) {
      exclusions.push({
        subject_id: sub,
        fdt_bytes: fdtSize,
        expected_fdt_bytes: expectedFdtBytes,
        intact_trials: matchedTrials.length,
        reason: 'degenerate zero variance in valence or arousal across intact trials',
      })
      continue
    }

    // Stream baseline slice via HTTP Range
    const bStart = (baseSamp + BASE_OFFSET_SAMP) * FRAME_BYTES
    const bEnd = bStart + BASE_LEN_SAMP * FRAME_BYTES - 1
    const baseSlice = await fetchCachedBuffer(
      fdtUrl,
      resolve(RAW_ROOT, `ds003751/${sub}_base.bin`),
      { start: bStart, end: bEnd },
    )

    const extractChannelsFromFdt = (
      buf: Buffer,
      nSamp: number,
    ): { readonly scalp12: Float64Array[]; readonly czRms: number; readonly emg1: Float64Array; readonly emg2: Float64Array } => {
      const scalp12 = DS003751_SCALP_12_IDX.map(() => new Float64Array(nSamp))
      const emg1 = new Float64Array(nSamp)
      const emg2 = new Float64Array(nSamp)
      let czSq = 0
      for (let t = 0; t < nSamp; t++) {
        const frameOff = t * FRAME_BYTES
        for (let c = 0; c < 12; c++) {
          scalp12[c]![t] = buf.readFloatLE(frameOff + DS003751_SCALP_12_IDX[c]! * 4)
        }
        const cz = buf.readFloatLE(frameOff + DS003751_CZ_IDX * 4)
        czSq += cz * cz
        emg1[t] = buf.readFloatLE(frameOff + DS003751_EMG1_IDX * 4)
        emg2[t] = buf.readFloatLE(frameOff + DS003751_EMG2_IDX * 4)
      }
      return { scalp12, czRms: Math.sqrt(czSq / nSamp), emg1, emg2 }
    }

    const baseRaw = extractChannelsFromFdt(baseSlice.buf, BASE_LEN_SAMP)
    const baseBp = baseRaw.scalp12.map((ch) => symmetricFftBandpass(ch, DS003751_SR, 1.0, 45.0, 0.5))
    const baseCarMean = new Float64Array(BASE_LEN_SAMP)
    for (let c = 0; c < 12; c++) {
      const sig = baseBp[c]!
      for (let t = 0; t < BASE_LEN_SAMP; t++) baseCarMean[t] = baseCarMean[t]! + sig[t]! / 12.0
    }
    const baseCar = baseBp.map((sig) => {
      const out = new Float64Array(BASE_LEN_SAMP)
      for (let t = 0; t < BASE_LEN_SAMP; t++) out[t] = sig[t]! - baseCarMean[t]!
      return out
    })
    const baseSpdUni = computeSpdCorrelation(baseBp)
    const baseSpdCar = computeSpdCorrelation(baseCar)
    let baseHSpec = 0
    let baseLzc = 0
    for (let c = 0; c < 12; c++) {
      baseHSpec += welchPsdAndEntropy(baseBp[c]!, DS003751_SR, 512).hSpecNorm
      baseLzc += lempelZiv76BlockAveraged(baseBp[c]!, 2000).meanLzc
    }

    // Stream each intact stimulus trial [10, 30] s via HTTP Range
    const trialRows: (readonly number[])[] = []
    const trialQcRows: {
      readonly trial_idx: number
      readonly max_scalp_broadband_uv2: number
      readonly min_scalp_broadband_uv2: number
      readonly emg1_broadband_uv2: number
      readonly emg2_broadband_uv2: number
      readonly scalp_artifact_rejected: boolean
      readonly emg1_artifact_rejected: boolean
      readonly emg2_artifact_rejected: boolean
      readonly rejection_reason: string
    }[] = []
    let stemMatchSub = 0
    const sliceHashes: string[] = []
    let cleanScalpCount = 0
    let cleanEmg1Count = 0
    let cleanEmg2Count = 0
    const cleanScalpMatched: (typeof matchedTrials)[number][] = []

    for (const tr of matchedTrials) {
      if (tr.stemMatched) stemMatchSub++
      const tByteStart = (tr.onsetSamp + TRIAL_OFFSET_SAMP) * FRAME_BYTES
      const tByteEnd = tByteStart + TRIAL_LEN_SAMP * FRAME_BYTES - 1
      const trSlice = await fetchCachedBuffer(
        fdtUrl,
        resolve(RAW_ROOT, `ds003751/${sub}_tr${String(tr.trialIdx).padStart(2, '0')}.bin`),
        { start: tByteStart, end: tByteEnd },
      )
      sliceHashes.push(trSlice.sha256)
      const raw = extractChannelsFromFdt(trSlice.buf, TRIAL_LEN_SAMP)
      const bp = raw.scalp12.map((ch) => symmetricFftBandpass(ch, DS003751_SR, 1.0, 45.0, 0.5))
      const emg1Bp = symmetricFftBandpass(raw.emg1, DS003751_SR, 1.0, 45.0, 0.5)
      const emg2Bp = symmetricFftBandpass(raw.emg2, DS003751_SR, 1.0, 45.0, 0.5)

      // Indices in DS003751_SCALP_12_NAMES:
      // 0:F3, 1:F7, 2:C3, 3:T7, 4:P3, 5:O1, 6:F4, 7:F8, 8:C4, 9:T8, 10:P4, 11:O2
      const wF3 = welchPsdAndEntropy(bp[0]!, DS003751_SR, 512)
      const wF7 = welchPsdAndEntropy(bp[1]!, DS003751_SR, 512)
      const wT7 = welchPsdAndEntropy(bp[3]!, DS003751_SR, 512)
      const wF4 = welchPsdAndEntropy(bp[6]!, DS003751_SR, 512)
      const wF8 = welchPsdAndEntropy(bp[7]!, DS003751_SR, 512)
      const wT8 = welchPsdAndEntropy(bp[9]!, DS003751_SR, 512)
      const wEmg1 = welchPsdAndEntropy(emg1Bp, DS003751_SR, 512)
      const wEmg2 = welchPsdAndEntropy(emg2Bp, DS003751_SR, 512)

      // Objective condition-blind trial-level engineering rail (> 2.5e5 uV^2 = 500 uV RMS) &
      // flat-line (< 1e-6 uV^2) gate applied independently to scalp channels and EMG channels.
      const scalpBroadbands = [
        wF3.broadband,
        wF4.broadband,
        wF7.broadband,
        wF8.broadband,
        wT7.broadband,
        wT8.broadband,
      ]
      const maxScalpBroadband = Math.max(...scalpBroadbands)
      const minScalpBroadband = Math.min(...scalpBroadbands)
      const scalpRail = maxScalpBroadband > RAIL_POWER_MAX_UV2
      const scalpFlat = minScalpBroadband < FLATLINE_POWER_MIN_UV2
      const scalpRejected = scalpRail || scalpFlat

      const emg1Rail = wEmg1.broadband > RAIL_POWER_MAX_UV2 || wEmg1.gamma > RAIL_POWER_MAX_UV2
      const emg1Flat = wEmg1.broadband < FLATLINE_POWER_MIN_UV2 || wEmg1.gamma < FLATLINE_POWER_MIN_UV2
      const emg1Rejected = emg1Rail || emg1Flat

      const emg2Rail = wEmg2.broadband > RAIL_POWER_MAX_UV2 || wEmg2.gamma > RAIL_POWER_MAX_UV2
      const emg2Flat = wEmg2.broadband < FLATLINE_POWER_MIN_UV2 || wEmg2.gamma < FLATLINE_POWER_MIN_UV2
      const emg2Rejected = emg2Rail || emg2Flat

      const reasons: string[] = []
      if (scalpRail) reasons.push(`scalp_rail_gt_2.5e5_uv2(${roundTo(maxScalpBroadband, 1)})`)
      if (scalpFlat) reasons.push(`scalp_flatline_lt_1e-6_uv2(${minScalpBroadband.toExponential(2)})`)
      if (emg1Rail) reasons.push(`emg1_rail_gt_2.5e5_uv2(${roundTo(wEmg1.broadband, 1)})`)
      if (emg1Flat) reasons.push(`emg1_flatline_lt_1e-6_uv2(${wEmg1.broadband.toExponential(2)})`)
      if (emg2Rail) reasons.push(`emg2_rail_gt_2.5e5_uv2(${roundTo(wEmg2.broadband, 1)})`)
      if (emg2Flat) reasons.push(`emg2_flatline_lt_1e-6_uv2(${wEmg2.broadband.toExponential(2)})`)
      const rejectionReason = reasons.length > 0 ? reasons.join(', ') : 'none'

      if (!scalpRejected) {
        cleanScalpCount++
        cleanScalpMatched.push(tr)
      }
      if (!emg1Rejected) cleanEmg1Count++
      if (!emg2Rejected) cleanEmg2Count++

      if (scalpRejected || emg1Rejected || emg2Rejected) {
        rejectedTrialsLog.push({
          subject_id: sub,
          trial_idx: tr.trialIdx,
          scalp_artifact_rejected: scalpRejected,
          emg1_artifact_rejected: emg1Rejected,
          emg2_artifact_rejected: emg2Rejected,
          max_scalp_broadband_uv2: roundTo(maxScalpBroadband, 4),
          min_scalp_broadband_uv2: roundTo(minScalpBroadband, 6),
          emg1_broadband_uv2: roundTo(wEmg1.broadband, 4),
          emg2_broadband_uv2: roundTo(wEmg2.broadband, 4),
          rejection_reason: rejectionReason,
        })
      }

      trialQcRows.push({
        trial_idx: tr.trialIdx,
        max_scalp_broadband_uv2: roundTo(maxScalpBroadband, 4),
        min_scalp_broadband_uv2: roundTo(minScalpBroadband, 6),
        emg1_broadband_uv2: roundTo(wEmg1.broadband, 4),
        emg2_broadband_uv2: roundTo(wEmg2.broadband, 4),
        scalp_artifact_rejected: scalpRejected,
        emg1_artifact_rejected: emg1Rejected,
        emg2_artifact_rejected: emg2Rejected,
        rejection_reason: rejectionReason,
      })

      const lnAlphaF3 = Math.log(Math.max(wF3.alpha, 1e-12))
      const lnAlphaF4 = Math.log(Math.max(wF4.alpha, 1e-12))
      const lnBgLeft = Math.log(Math.max(0.5 * (wF7.betaGamma14_45 + wT7.betaGamma14_45), 1e-12))
      const lnBgRight = Math.log(Math.max(0.5 * (wF8.betaGamma14_45 + wT8.betaGamma14_45), 1e-12))
      const lnDeltaFt6 = Math.log(
        Math.max((wF3.delta + wF4.delta + wF7.delta + wF8.delta + wT7.delta + wT8.delta) / 6.0, 1e-12),
      )
      const lnThetaFt6 = Math.log(
        Math.max((wF3.theta + wF4.theta + wF7.theta + wF8.theta + wT7.theta + wT8.theta) / 6.0, 1e-12),
      )
      const lnEmgGamma1 = Math.log(Math.max(wEmg1.gamma, 1e-12))
      const lnEmgGamma2 = Math.log(Math.max(wEmg2.gamma, 1e-12))

      trialRows.push([
        tr.trialIdx,
        roundTo(tr.onsetSamp / DS003751_SR, 2),
        roundTo(tr.valence, 3),
        roundTo(tr.arousal, 3),
        roundTo(tr.dominance, 3),
        roundTo(tr.liking, 3),
        roundTo(lnAlphaF3, 5),
        roundTo(lnAlphaF4, 5),
        roundTo(lnBgLeft, 5),
        roundTo(lnBgRight, 5),
        roundTo(lnDeltaFt6, 5),
        roundTo(lnThetaFt6, 5),
        roundTo(lnEmgGamma1, 5),
        roundTo(lnEmgGamma2, 5),
      ])
    }

    const compute2x2 = (arr: readonly (typeof matchedTrials)[number][]) => {
      if (arr.length < 4) return { valid: false, pH: 0, pL: 0, nH: 0, nL: 0 }
      const vals = arr.map((t) => t.valence).sort((a, b) => a - b)
      const arss = arr.map((t) => t.arousal).sort((a, b) => a - b)
      const medV = vals[vals.length >> 1]!
      const medA = arss[arss.length >> 1]!
      let pH = 0
      let pL = 0
      let nH = 0
      let nL = 0
      for (const t of arr) {
        const hiV = t.valence >= medV
        const hiA = t.arousal >= medA
        if (hiV && hiA) pH++
        else if (hiV && !hiA) pL++
        else if (!hiV && hiA) nH++
        else nL++
      }
      return { valid: pH > 0 && pL > 0 && nH > 0 && nL > 0, pH, pL, nH, nL }
    }

    const gridRaw = compute2x2(matchedTrials)
    const gridClean = compute2x2(cleanScalpMatched)

    totalTrials += trialRows.length
    totalCleanScalpTrials += cleanScalpCount
    totalCleanEmg1Trials += cleanEmg1Count
    totalCleanEmg2Trials += cleanEmg2Count
    totalStemMatches += stemMatchSub
    totalStemPairs += matchedTrials.length
    if (fdtComplete) completeFdtCount++
    if (cleanScalpCount >= 6) ge6TrialCount++

    console.log(
      `  [OK] ${sub}: complete=${fdtComplete} raw=${trialRows.length} cleanScalp=${cleanScalpCount} cleanEMG=(${cleanEmg1Count},${cleanEmg2Count}) stemMatch=${stemMatchSub}/${matchedTrials.length} Cz_rms=${baseRaw.czRms.toFixed(4)}uV`,
    )

    subjects.push({
      subject_id: sub,
      fdt_complete: fdtComplete,
      fdt_bytes: fdtSize,
      expected_fdt_bytes: expectedFdtBytes,
      events_sha256: evObj.sha256,
      beh_sha256: behObj.sha256,
      eeg_json_sha256: eegJsonObj.sha256,
      trial_slices_merkle_sha256: sha256Hex(sliceHashes.join(',')),
      stem_match_count: stemMatchSub,
      trial_count: trialRows.length,
      raw_trial_count: trialRows.length,
      clean_scalp_trial_count: cleanScalpCount,
      clean_emg1_trial_count: cleanEmg1Count,
      clean_emg2_trial_count: cleanEmg2Count,
      residual_ols_df_raw: trialRows.length - 3,
      residual_ols_df_clean_scalp: cleanScalpCount - 3,
      total_logged_stimuli: stmRows.length,
      valid_2x2: gridClean.valid,
      valid_2x2_raw: gridRaw.valid,
      valid_2x2_clean_scalp: gridClean.valid,
      cell_counts: { pH: gridClean.pH, pL: gridClean.pL, nH: gridClean.nH, nL: gridClean.nL },
      cell_counts_raw: { pH: gridRaw.pH, pL: gridRaw.pL, nH: gridRaw.nH, nL: gridRaw.nL },
      baseline: {
        byte_range: `bytes=${bStart}-${bEnd}`,
        fdt_slice_sha256: baseSlice.sha256,
        samples: BASE_LEN_SAMP,
        cz_ref_rms_uv: roundTo(baseRaw.czRms, 6),
        ridge_applied: baseSpdUni.ridgeApplied,
        min_cholesky_diag: roundTo(baseSpdUni.minCholeskyDiag, 6),
        ridge_applied_car: baseSpdCar.ridgeApplied,
        min_cholesky_diag_car: roundTo(baseSpdCar.minCholeskyDiag, 6),
        h_spec_norm_12ch_uni: roundTo(baseHSpec / 12, 6),
        lzc_norm_12ch_uni: roundTo(baseLzc / 12, 6),
        var_uv2: baseSpdUni.varUv2.map((v) => roundTo(v, 4)),
        corr_12x12_ut: packStrictUpperTri(baseSpdUni.corr, 6),
        corr_12x12_car_ut: packStrictUpperTri(baseSpdCar.corr, 6),
      },
      trials: trialRows,
      trial_qc: trialQcRows,
    })
  }

  return {
    schema: 'vibe-open-human-eeg-dens-affective-v2',
    dataset_id: 'ds003751',
    doi: 'doi:10.18112/openneuro.ds003751.v1.0.2',
    license:
      'CC0 (dataset_description.json) / ODbL-DbCL notice (README, full attribution preserved)',
    citation:
      'Mishra, S., Asif, M., Tiwary, U. S., & Srinivasan, N. (IIIT Allahabad), Dataset on Emotion with Naturalistic Stimuli (DENS), OpenNeuro ds003751 v1.0.2',
    s3_base_url: `${S3_BASE}/ds003751/`,
    dataset_description_sha256: dsDesc.sha256,
    participants_tsv_sha256: partTsv.sha256,
    reference_set_sha256: refSet.sha256,
    total_s3_subjects_audited: DS003751_ALL_SUBJECTS.length,
    subject_count: subjects.length,
    complete_fdt_subject_count: completeFdtCount,
    truncated_fdt_subject_count: subjects.length - completeFdtCount,
    ge6_trial_subject_count: ge6TrialCount,
    total_trials: totalTrials,
    raw_total_trials: totalTrials,
    clean_scalp_total_trials: totalCleanScalpTrials,
    clean_emg1_total_trials: totalCleanEmg1Trials,
    clean_emg2_total_trials: totalCleanEmg2Trials,
    stem_match_total: totalStemMatches,
    stem_pairs_total: totalStemPairs,
    artifact_gate: {
      condition_blind: true,
      scalp_channels_checked: ['F3', 'F4', 'F7', 'F8', 'T7', 'T8'],
      rail_power_max_uv2: RAIL_POWER_MAX_UV2,
      rail_rms_equiv_uv: 500.0,
      flatline_power_min_uv2: FLATLINE_POWER_MIN_UV2,
      emg_gated_independently: true,
      note: 'Condition-blind trial-level engineering rail (> 2.5e5 uV^2 = 500 uV RMS, matching ds005620) and flat-line (< 1e-6 uV^2) gate applied independently to scalp channels and EMG_1/EMG_2. All raw trials are retained with explicit boolean QC flags so primary artifact-cleaned and raw uncleaned sensitivities run side by side.',
    },
    rejected_trials_log: rejectedTrialsLog,
    selection_protocol:
      'All 40 subject directories on OpenNeuro ds003751 v1.0.2 S3 were audited. Subjects lacking beh.tsv (6) or having upstream truncated .fdt binaries leaving < 4 complete [10,30] s stimulus epochs (16) are excluded and logged with exact byte counts. All remaining OLS-valid subjects (>= 4 intact epochs, non-degenerate valence and arousal variance) are retained and explicitly tagged for complete-file (fdt_complete=true, N=9), truncated-file (fdt_complete=false, N=9, including 4 subjects with n=4 trials / df=1 residual DOF), >= 6-trial, and all-OLS-valid sensitivity tiers.',
    exclusions,
    preprocessing: {
      sr_hz: DS003751_SR,
      nbchan_raw: DS003751_NBCHAN,
      event_timing_note:
        'ds003751 events.tsv onset is exported directly in 250 Hz sample indices (verified to < 10 ms against beh.tsv MouseClick timestamps and 60.5 s vlnc-stm clip duration).',
      trial_epoch_window_sec: [10, 30],
      baseline_window_sec: [2, 22],
      filter: 'symmetric_fft_bandpass_1_45hz_mirror_padded_2s_hann_edge_0.5hz',
      psd_method: 'welch_hann_512_samples_50pct_overlap_half_open_adjacent_bands_on_1_45hz_epochs',
      delta_band_hz: [1, 4],
      theta_band_hz: [4, 8],
      alpha_band_hz: [8, 13],
      beta_gamma_band_hz: [14, 45],
      emg_gamma_band_hz: [30, 45],
      egi_to_1020_mapping: {
        F3: 'E24 (idx 23)',
        F7: 'E33 (idx 32)',
        C3: 'E36 (idx 35)',
        T7: 'E45 (idx 44)',
        P3: 'E52 (idx 51)',
        O1: 'E70 (idx 69)',
        F4: 'E124 (idx 123)',
        F8: 'E122 (idx 121)',
        C4: 'E104 (idx 103)',
        T8: 'E108 (idx 107)',
        P4: 'E92 (idx 91)',
        O2: 'E83 (idx 82)',
        Cz_ref: 'E129 (idx 128)',
        EMG1: 'EMG (idx 130)',
        EMG2: 'EMG_2 (idx 131)',
      },
      trial_columns: [
        'trial_idx',
        'onset_sec',
        'valence',
        'arousal',
        'dominance',
        'liking',
        'ln_alpha_f3',
        'ln_alpha_f4',
        'ln_bg_left_f7t7',
        'ln_bg_right_f8t8',
        'ln_delta_ft6',
        'ln_theta_ft6',
        'ln_emg_gamma_1',
        'ln_emg_gamma_2',
      ],
    },
    channels_12: [...DS003751_SCALP_12_NAMES],
    hemisphere_left: [0, 1, 2, 3, 4, 5],
    hemisphere_right: [6, 7, 8, 9, 10, 11],
    subjects,
  }
}

function compactJson(obj: unknown): string {
  // Compact single-line numeric arrays for clean git diffs and small file size (< 650 KB combined)
  const pretty = JSON.stringify(obj, null, 2)
  return pretty.replace(/\[\n(\s+(?:-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|"[^"]*"),?\n)+\s+\]/g, (block) => {
    const inner = block
      .slice(1, -1)
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .join('')
    return `[${inner}]`
  })
}

async function main(): Promise<void> {
  const commit = process.argv.includes('--commit')
  const ds4541 = await extractDs004541()
  const ds3751 = await extractDs003751()

  const json4541 = compactJson(ds4541) + '\n'
  const json3751 = compactJson(ds3751) + '\n'
  const bytes4541 = Buffer.byteLength(json4541, 'utf8')
  const bytes3751 = Buffer.byteLength(json3751, 'utf8')
  const combined = bytes4541 + bytes3751

  console.log('\n=== EXTRACTION SUMMARY ===')
  console.log(
    `  ds004541-clinical-anesthesia.json: ${(bytes4541 / 1024).toFixed(1)} KB (N=${ds4541.subject_count}, exclusions=${ds4541.exclusions.length})`,
  )
  console.log(
    `  ds003751-dens-affective.json:      ${(bytes3751 / 1024).toFixed(1)} KB (N=${ds3751.subject_count}, complete=${ds3751.complete_fdt_subject_count}, ge6=${ds3751.ge6_trial_subject_count}, trials=${ds3751.total_trials}, exclusions=${ds3751.exclusions.length})`,
  )
  console.log(`  Combined NEW JSON size:            ${(combined / 1024).toFixed(1)} KB (< 650 KB limit)`)

  if (combined >= 650 * 1024) {
    throw new Error(`Combined new JSON size ${(combined / 1024).toFixed(1)} KB exceeds 650 KB budget`)
  }

  if (commit) {
    mkdirSync(OUT_DIR, { recursive: true })
    const p1 = resolve(OUT_DIR, 'ds004541-clinical-anesthesia.json')
    const p2 = resolve(OUT_DIR, 'ds003751-dens-affective.json')
    writeFileSync(p1, json4541, 'utf8')
    writeFileSync(p2, json3751, 'utf8')
    console.log(`  WROTE ${p1}`)
    console.log(`  WROTE ${p2}`)
  } else {
    console.log('  (dry-run report only, pass --commit to write JSON artifacts)')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
