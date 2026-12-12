// =================================================================================================
// Frontier 7B/8B E8 Voronoi (2/3/4-Bit) + WHT64 LLM Engine: Independent TypeScript Mirror
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// bit-exact algorithmic mirror of `code/compute/physics/e8-frontier-llm-benchmark-rust/src/lib.rs`
// including exact E8 240 roots + D4 + D4 48-root orthogonal embedding, exact H8/H64 Walsh-Hadamard,
// exact Conway-Sloane O(8) decoder, exact E8 / 2^b E8 Voronoi bijections (b = 2, 3, 4), analytical
// and empirical G(Z^8) / G(E_8) = 1080 / 929 shaping gain, exact Llama-3-8B & Qwen-2.5-7B VRAM
// accounting, IEEE 754 binary16 FP16 scale quantization, calibrated heavy-tailed 7B/8B projection
// quantization suite, and perturbation knobs for 8 genuine live negative-control mutants.

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19] as const

export const E8_K5_LUT_ENTRIES = 56_881
export const E8_K5_LUT_BITS = E8_K5_LUT_ENTRIES * 64
export const G_Z8_EXACT = 1080 / 12960
export const G_E8_EXACT = 929 / 12960
export const G_GAIN_RATIO_EXACT = 1080 / 929

export const VORONOI_DITHER = [
  0.013, 0.017, 0.019, 0.023, 0.029, 0.031, 0.037, 0.041,
] as const

export const NF4_LEVELS = [
  -1.0,
  -0.6961928009986877,
  -0.5250730514526367,
  -0.39491748809814453,
  -0.28444138169288635,
  -0.18477343022823334,
  -0.09105003625154495,
  0.0,
  0.07958029955625534,
  0.16093020141124725,
  0.24611230194568634,
  0.33791524171829224,
  0.44070982933044434,
  0.5626170039176941,
  0.7229568362236023,
  1.0,
] as const

export const IQ2_LEVELS = [
  -1.5104176,
  -0.4527800,
  0.4527800,
  1.5104176,
] as const

const F32_BUF = new ArrayBuffer(4)
const F32_VIEW = new Float32Array(F32_BUF)
const U32_VIEW = new Uint32Array(F32_BUF)

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export function f32ToF16Bits(val: number, truncateMantissaBits = 0): number {
  F32_VIEW[0] = val
  const bits = U32_VIEW[0]!
  const sign = (bits >>> 16) & 0x8000
  const exp = (bits >>> 23) & 0xff
  const mant = bits & 0x007fffff
  if (exp === 255) {
    return mant !== 0 ? sign | 0x7e00 : sign | 0x7c00
  }
  const unbiased = exp - 127
  if (unbiased > 15) return sign | 0x7c00
  if (unbiased < -14) {
    if (unbiased < -25) return sign
    const fullM = mant | 0x00800000
    const shift = -14 - unbiased + 13
    const half = 1 << (shift - 1)
    const mask = (1 << shift) - 1
    const rem = fullM & mask
    let q = fullM >>> shift
    if (rem > half || (rem === half && (q & 1) !== 0)) q++
    return (sign | q) & 0xffff
  }
  const hExp = unbiased + 15
  const rem = mant & 0x1fff
  let hMant = mant >>> 13
  if (rem > 0x1000 || (rem === 0x1000 && (hMant & 1) !== 0)) {
    hMant++
    if (hMant === 0x400) {
      const newExp = hExp + 1
      if (newExp >= 31) return sign | 0x7c00
      return (sign | (newExp << 10)) & 0xffff
    }
  }
  if (truncateMantissaBits > 0) {
    const keepMask = (~((1 << truncateMantissaBits) - 1)) & 0x3ff
    hMant &= keepMask
  }
  return (sign | (hExp << 10) | (hMant & 0x3ff)) & 0xffff
}

export function f16BitsToF32(h: number): number {
  const sign = ((h & 0x8000) << 16) >>> 0
  const exp = (h >>> 10) & 0x1f
  const mant = h & 0x03ff
  if (exp === 0) {
    if (mant === 0) {
      U32_VIEW[0] = sign
      return F32_VIEW[0]!
    }
    let m = mant
    let e = -14
    while ((m & 0x0400) === 0) {
      m <<= 1
      e--
    }
    m &= 0x03ff
    const fExp = ((e + 127) << 23) >>> 0
    U32_VIEW[0] = (sign | fExp | (m << 13)) >>> 0
    return F32_VIEW[0]!
  }
  if (exp === 31) {
    const fMant = mant !== 0 ? (mant << 13) | 0x00400000 : 0
    U32_VIEW[0] = (sign | 0x7f800000 | fMant) >>> 0
    return F32_VIEW[0]!
  }
  const fExp = ((exp + 112) << 23) >>> 0
  U32_VIEW[0] = (sign | fExp | (mant << 13)) >>> 0
  return F32_VIEW[0]!
}

export function roundToF16(v: number, truncateMantissaBits = 0): number {
  return f16BitsToF32(f32ToF16Bits(v, truncateMantissaBits))
}

export function roundHalfAwayFromZero(x: number): number {
  return x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5)
}

export function halton(indexIn: number, base: number): number {
  let index = indexIn
  let f = 1.0
  let r = 0.0
  while (index > 0) {
    f /= base
    r += f * (index % base)
    index = Math.floor(index / base)
  }
  return r
}

export function deterministicGaussian(len: number, seedOffset: number): Float64Array {
  const out = new Float64Array(len)
  const nBlocks = Math.ceil(len / 8)
  for (let b = 0; b < nBlocks; b++) {
    const idx = b + 1 + seedOffset
    for (let p = 0; p < 4; p++) {
      const u1 = Math.max(halton(idx, at(PRIMES, 2 * p)), 1e-12)
      const u2 = halton(idx, at(PRIMES, 2 * p + 1))
      const r = Math.sqrt(-2.0 * Math.log(u1))
      const th = 2.0 * Math.PI * u2
      const pos = b * 8 + 2 * p
      if (pos < len) out[pos] = r * Math.cos(th)
      if (pos + 1 < len) out[pos + 1] = r * Math.sin(th)
    }
  }
  return out
}

function popcount32(xIn: number): number {
  let x = xIn >>> 0
  x = x - ((x >>> 1) & 0x55555555)
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333)
  return (Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24) >>> 0
}

function popcount64(xIn: bigint): number {
  const lo = Number(xIn & 0xffffffffn) >>> 0
  const hi = Number((xIn >> 32n) & 0xffffffffn) >>> 0
  return popcount32(lo) + popcount32(hi)
}

export function deterministicRademacher(len: number, seed: number): Float64Array {
  const out = new Float64Array(len)
  const mask64 = 0xffffffffffffffffn
  const sBig = BigInt(seed)
  for (let i = 0; i < len; i++) {
    const h = (((BigInt(i) * 2654435761n) & mask64) ^ ((sBig * 2246822519n) & mask64)) & mask64
    out[i] = popcount64(h) % 2 === 0 ? 1.0 : -1.0
  }
  return out
}

export function calibratedFrontierWeights(rows: number, cols: number, seedOffset: number): Float64Array {
  const n = rows * cols
  const gMain = deterministicGaussian(n, seedOffset)
  const gChi = deterministicGaussian(rows * 4, seedOffset + 7919)
  const out = new Float64Array(n)
  for (let r = 0; r < rows; r++) {
    let chi2 = 0
    for (let k = 0; k < 4; k++) {
      const v = gChi[r * 4 + k]!
      chi2 += v * v
    }
    const scaleRow = Math.sqrt(4.0 / Math.max(chi2, 0.35)) * 0.022
    const rowBase = r * cols
    for (let c = 0; c < cols; c++) {
      const outlierMult =
        c % 64 === 7 && r % 8 === 3 ? 8.5 : c % 128 === 19 ? 2.2 : 1.0
      out[rowBase + c] = gMain[rowBase + c]! * scaleRow * outlierMult
    }
  }
  return out
}

export function excessKurtosis(v: ArrayLike<number>): number {
  const n = v.length
  let mean = 0
  for (let i = 0; i < n; i++) mean += v[i]!
  mean /= n
  let m2 = 0
  let m4 = 0
  for (let i = 0; i < n; i++) {
    const d = v[i]! - mean
    const d2 = d * d
    m2 += d2
    m4 += d2 * d2
  }
  m2 /= n
  m4 /= n
  return m2 < 1e-18 ? 0 : m4 / (m2 * m2) - 3.0
}

// =================================================================================================
// 1. EXACT E8 ROOTS, D4 + D4 EMBEDDING, WALSH-HADAMARD, CONWAY-SLOANE & VORONOI CODECS
// =================================================================================================

export function generateD4Roots24(): number[][] {
  const roots: number[][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

export function generateE8RootsDoubled(): number[][] {
  const roots: number[][] = []
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      for (const si of [-2, 2]) {
        for (const sj of [-2, 2]) {
          const v = [0, 0, 0, 0, 0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  for (let mask = 0; mask < 256; mask++) {
    if (popcount32(mask) % 2 === 0) {
      const v: number[] = []
      for (let k = 0; k < 8; k++) v.push(((mask >>> k) & 1) === 1 ? -1 : 1)
      roots.push(v)
    }
  }
  return roots
}

export function fwhtInPlace(buf: Float64Array, offset: number, len: number, scaleOverride?: number): void {
  let h = 1
  while (h < len) {
    for (let i = 0; i < len; i += h * 2) {
      for (let j = i; j < i + h; j++) {
        const a = buf[offset + j]!
        const b = buf[offset + j + h]!
        buf[offset + j] = a + b
        buf[offset + j + h] = a - b
      }
    }
    h <<= 1
  }
  const inv = scaleOverride ?? 1.0 / Math.sqrt(len)
  for (let k = 0; k < len; k++) {
    buf[offset + k] = buf[offset + k]! * inv
  }
}

export function hadamard1DForward(
  w: Float64Array,
  rows: number,
  cols: number,
  block: number,
  signsC: Float64Array,
): Float64Array {
  const out = Float64Array.from(w)
  for (let r = 0; r < rows; r++) {
    const base = r * cols
    for (let c = 0; c < cols; c++) out[base + c] = out[base + c]! * signsC[c]!
    for (let b = 0; b < cols / block; b++) fwhtInPlace(out, base + b * block, block)
  }
  return out
}

export function hadamard1DInverse(
  w: Float64Array,
  rows: number,
  cols: number,
  block: number,
  signsC: Float64Array,
): Float64Array {
  const out = Float64Array.from(w)
  for (let r = 0; r < rows; r++) {
    const base = r * cols
    for (let b = 0; b < cols / block; b++) fwhtInPlace(out, base + b * block, block)
    for (let c = 0; c < cols; c++) out[base + c] = out[base + c]! * signsC[c]!
  }
  return out
}

export function quantizeD8(x: readonly number[], skipParityFlip = false): number[] {
  const f = [0, 0, 0, 0, 0, 0, 0, 0]
  let sum = 0
  let wk = 0
  let werr = -1.0
  let wdelta = 0.0
  for (let i = 0; i < 8; i++) {
    const xi = at(x, i)
    const ri = roundHalfAwayFromZero(xi)
    f[i] = ri
    sum += ri
    const d = xi - ri
    const ad = Math.abs(d)
    if (ad > werr) {
      werr = ad
      wk = i
      wdelta = d
    }
  }
  if (!skipParityFlip && (sum & 1) !== 0) {
    f[wk] = f[wk]! + (wdelta >= 0 ? 1.0 : -1.0)
  }
  return f
}

export function quantizeE8(x: readonly number[], skipParityFlip = false): number[] {
  const q0 = quantizeD8(x, skipParityFlip)
  const shifted = [
    at(x, 0) - 0.5,
    at(x, 1) - 0.5,
    at(x, 2) - 0.5,
    at(x, 3) - 0.5,
    at(x, 4) - 0.5,
    at(x, 5) - 0.5,
    at(x, 6) - 0.5,
    at(x, 7) - 0.5,
  ]
  const q1 = quantizeD8(shifted, skipParityFlip).map((v) => v + 0.5)
  let d0 = 0
  let d1 = 0
  for (let i = 0; i < 8; i++) {
    const e0 = at(x, i) - at(q0, i)
    const e1 = at(x, i) - at(q1, i)
    d0 += e0 * e0
    d1 += e1 * e1
  }
  return d0 <= d1 ? q0 : q1
}

export function e8ShellCount(maxK: number): bigint {
  let total = 1n
  for (let k = 1; k <= maxK; k++) {
    let s = 0n
    for (let d = 1; d * d <= k; d++) {
      if (k % d === 0) {
        const db = BigInt(d)
        s += db * db * db
        const q = k / d
        if (q !== d) {
          const qb = BigInt(q)
          s += qb * qb * qb
        }
      }
    }
    total += 240n * s
  }
  return total
}

export function e8DoubledToCoords(u: readonly number[]): number[] {
  const z7 = at(u, 7)
  const y6 = Math.trunc((at(u, 6) - z7) / 2)
  const y5 = Math.trunc((at(u, 5) - z7) / 2)
  const y4 = Math.trunc((at(u, 4) - z7) / 2)
  const y3 = Math.trunc((at(u, 3) - z7) / 2)
  const y2 = Math.trunc((at(u, 2) - z7) / 2)
  const y1 = Math.trunc((at(u, 1) - z7) / 2)
  const y0 = Math.trunc((at(u, 0) - z7) / 2)
  const z6 = y6
  const z5 = y5 + z6
  const z4 = y4 + z5
  const z3 = y3 + z4
  const z2 = y2 + z3
  const z1 = y1 + z2
  const z0 = Math.trunc((y0 + z1) / 2)
  return [z0, z1, z2, z3, z4, z5, z6, z7]
}

export function e8FromCoords(z: readonly number[], basisDelta = 0): number[] {
  const h = 0.5 * at(z, 7)
  return [
    (2 + basisDelta) * at(z, 0) - at(z, 1) + h,
    at(z, 1) - at(z, 2) + h,
    at(z, 2) - at(z, 3) + h,
    at(z, 3) - at(z, 4) + h,
    at(z, 4) - at(z, 5) + h,
    at(z, 5) - at(z, 6) + h,
    at(z, 6) + h,
    h,
  ]
}

export function e8VoronoiEncode(u: readonly number[], bits: number): number {
  const m = 1 << bits
  const mask = m - 1
  const z = e8DoubledToCoords(u)
  let code = 0
  for (let i = 0; i < 8; i++) {
    const zi = ((at(z, i) % m) + m) % m
    code = (code | ((zi & mask) << (i * bits))) >>> 0
  }
  return code >>> 0
}

export function e8VoronoiDecode(
  code: number,
  bits: number,
  options?: { readonly basisDelta?: number; readonly ditherOffset?: number },
): number[] {
  const m = 1 << bits
  const invM = 1.0 / m
  const mask = m - 1
  const z: number[] = []
  for (let i = 0; i < 8; i++) z.push((code >>> (i * bits)) & mask)
  const v = e8FromCoords(z, options?.basisDelta ?? 0)
  const dOff = options?.ditherOffset ?? 0
  const scaled = v.map((vi, idx) => (vi - (at(VORONOI_DITHER, idx) + dOff)) * invM)
  const q = quantizeE8(scaled)
  return v.map((vi, idx) => vi - m * at(q, idx))
}

export interface TsE8AlgebraAudit {
  readonly type1IntegerRoots: number
  readonly type2HalfIntegerRoots: number
  readonly totalRoots: number
  readonly allNormSqEq2: boolean
  readonly allInnerProductsInteger: boolean
  readonly d4LeftCount: number
  readonly d4RightCount: number
  readonly d4DirectSumTotal: number
  readonly d4OrthogonalPairsVerified: number
  readonly d4EmbeddingDefects: number
  readonly h8OrthogonalityMaxErr: number
  readonly h8SpikePeakBefore: number
  readonly h8SpikePeakAfter: number
  readonly h8SpikeSqReductionFactor: number
  readonly conwaySloaneDefects: number
  readonly e8K5ShellCardinality: bigint
  readonly voronoi2BitDefects: number
  readonly voronoi3BitDefects: number
  readonly voronoi4BitDefects: number
  readonly voronoi2BitMeanNormSq: number
  readonly gZ8Analytical: number
  readonly gE8Analytical: number
  readonly gRatioAnalytical: number
  readonly gGainDbAnalytical: number
  readonly gZ8Empirical: number
  readonly gE8Empirical: number
  readonly gRatioEmpirical: number
  readonly gGainDbEmpirical: number
}

export function runTsE8AlgebraAudit(options?: {
  readonly skipParityFlip?: boolean
  readonly h8ScaleOverride?: number
  readonly voronoiBasisDelta?: number
  readonly voronoiDitherOffset?: number
  readonly d4RightShiftSlot?: number
  readonly replaceE8WithCubicInShaping?: boolean
}): TsE8AlgebraAudit {
  const roots = generateE8RootsDoubled()
  const type1 = roots.filter((r) => at(r, 0) % 2 === 0).length
  const type2 = roots.filter((r) => at(r, 0) % 2 !== 0).length
  let allNorm2 = true
  let allIntIp = true
  for (const r of roots) {
    if (r.reduce((s, x) => s + x * x, 0) !== 8) allNorm2 = false
  }
  for (let i = 0; i < roots.length; i++) {
    const ri = at(roots, i)
    for (let j = i; j < roots.length; j++) {
      const rj = at(roots, j)
      let ip4 = 0
      for (let k = 0; k < 8; k++) ip4 += at(ri, k) * at(rj, k)
      if (ip4 % 4 !== 0) allIntIp = false
    }
  }

  // D_4 + D_4 orthogonal embedding inside E_8
  const d4 = generateD4Roots24()
  const shift = options?.d4RightShiftSlot ?? 4
  let d4Defects = 0
  let orthPairs = 0
  for (const v of d4) {
    const uLeft = [2 * at(v, 0), 2 * at(v, 1), 2 * at(v, 2), 2 * at(v, 3), 0, 0, 0, 0]
    const recLeft = e8FromCoords(e8DoubledToCoords(uLeft))
    if (
      uLeft.reduce((s, x) => s + x * x, 0) !== 8 ||
      uLeft.some((u, k) => Math.abs(at(recLeft, k) * 2.0 - u) > 1e-12)
    ) {
      d4Defects++
    }
    const uRight = [0, 0, 0, 0, 0, 0, 0, 0]
    for (let k = 0; k < 4; k++) uRight[(shift + k) % 8] = 2 * at(v, k)
    const recRight = e8FromCoords(e8DoubledToCoords(uRight))
    if (
      uRight.reduce((s, x) => s + x * x, 0) !== 8 ||
      uRight.some((u, k) => Math.abs(at(recRight, k) * 2.0 - u) > 1e-12)
    ) {
      d4Defects++
    }
    for (const w of d4) {
      const uR = [0, 0, 0, 0, 0, 0, 0, 0]
      for (let k = 0; k < 4; k++) uR[(shift + k) % 8] = 2 * at(w, k)
      let dot = 0
      for (let k = 0; k < 8; k++) dot += at(uLeft, k) * at(uR, k)
      if (dot !== 0) d4Defects++
      else orthPairs++
    }
  }

  const h8: number[][] = Array.from({ length: 8 }, () => [0, 0, 0, 0, 0, 0, 0, 0])
  for (let col = 0; col < 8; col++) {
    const e = new Float64Array(8)
    e[col] = 1.0
    fwhtInPlace(e, 0, 8, options?.h8ScaleOverride)
    for (let row = 0; row < 8; row++) h8[row]![col] = e[row]!
  }
  let maxOrthErr = 0
  let spikePeakAfter = 0
  for (let i = 0; i < 8; i++) {
    spikePeakAfter = Math.max(spikePeakAfter, Math.abs(h8[i]![0]!))
    for (let j = 0; j < 8; j++) {
      let dot = 0
      for (let k = 0; k < 8; k++) dot += h8[k]![i]! * h8[k]![j]!
      maxOrthErr = Math.max(maxOrthErr, Math.abs(dot - (i === j ? 1 : 0)))
    }
  }

  const testPts = deterministicGaussian(8 * 64, 503)
  let csDefects = 0
  for (let b = 0; b < 64; b++) {
    const x = [0, 0, 0, 0, 0, 0, 0, 0]
    let normSq = 0
    for (let k = 0; k < 8; k++) {
      const v = testPts[b * 8 + k]!
      x[k] = v
      normSq += v * v
    }
    const sc = 0.95 / Math.max(Math.sqrt(normSq), 1e-9)
    for (let k = 0; k < 8; k++) x[k] = x[k]! * sc
    const q = quantizeE8(x, options?.skipParityFlip ?? false)
    let dq = 0
    for (let k = 0; k < 8; k++) dq += (x[k]! - q[k]!) ** 2
    let bestD = x.reduce((s, v) => s + v * v, 0)
    for (const r of roots) {
      let d = 0
      for (let k = 0; k < 8; k++) d += (x[k]! - 0.5 * at(r, k)) ** 2
      if (d < bestD) bestD = d
    }
    if (Math.abs(dq - bestD) > 1e-11) csDefects++
  }

  const checkVoronoi = (bits: number): { defects: number; meanNormSq: number } => {
    let defects = 0
    let normSqSum = 0
    const maskAll = bits === 4 ? 0xffffffff : ((1 << (8 * bits)) - 1) >>> 0
    const useFast = (options?.voronoiBasisDelta ?? 0) === 0 && (options?.voronoiDitherOffset ?? 0) === 0
    for (let step = 0; step < 4096; step++) {
      const raw =
        bits === 2
          ? step * 15
          : bits === 3
            ? step * 4093
            : Math.imul(step, 1_048_573) >>> 0
      const c = (raw & maskAll) >>> 0
      if (useFast) {
        e8VoronoiDecodeFast(c, bits, SCR_DEC)
        for (let k = 0; k < 8; k++) {
          const v = SCR_DEC[k]!
          normSqSum += v * v
          const q2 = v * 2.0
          SCR_U[k] = q2 >= 0 ? Math.floor(q2 + 0.5) : -Math.floor(-q2 + 0.5)
        }
        if (e8VoronoiEncodeFast(SCR_U, bits) !== c) defects++
      } else {
        const dec = e8VoronoiDecode(c, bits, {
          basisDelta: options?.voronoiBasisDelta,
          ditherOffset: options?.voronoiDitherOffset,
        })
        for (let k = 0; k < 8; k++) normSqSum += at(dec, k) ** 2
        const u = dec.map((v) => roundHalfAwayFromZero(v * 2.0))
        if (e8VoronoiEncode(u, bits) !== c) defects++
      }
    }
    return { defects, meanNormSq: normSqSum / 4096 }
  }
  const v2 = checkVoronoi(2)
  const v3 = checkVoronoi(3)
  const v4 = checkVoronoi(4)

  const nEmp = 8192
  const empPts = deterministicGaussian(nEmp * 8, 2027)
  let sumZ8 = 0
  let sumE8 = 0
  const replaceCubic = options?.replaceE8WithCubicInShaping ?? false
  for (let b = 0; b < nEmp; b++) {
    const base = b * 8
    for (let k = 0; k < 8; k++) SCR_Y[k] = empPts[base + k]! * 3.5
    if (replaceCubic) {
      for (let k = 0; k < 8; k++) {
        const xk = SCR_Y[k]!
        const r = xk >= 0 ? Math.floor(xk + 0.5) : -Math.floor(-xk + 0.5)
        const e = xk - r
        sumZ8 += e * e
        sumE8 += e * e
      }
    } else {
      quantizeE8Into(SCR_Y, SCR_DEC)
      for (let k = 0; k < 8; k++) {
        const xk = SCR_Y[k]!
        const r = xk >= 0 ? Math.floor(xk + 0.5) : -Math.floor(-xk + 0.5)
        const ez = xk - r
        const ee = xk - SCR_DEC[k]!
        sumZ8 += ez * ez
        sumE8 += ee * ee
      }
    }
  }
  const gZ8Emp = sumZ8 / (nEmp * 8)
  const gE8Emp = sumE8 / (nEmp * 8)
  const gRatioEmp = gZ8Emp / gE8Emp

  return {
    type1IntegerRoots: type1,
    type2HalfIntegerRoots: type2,
    totalRoots: roots.length,
    allNormSqEq2: allNorm2,
    allInnerProductsInteger: allIntIp,
    d4LeftCount: d4.length,
    d4RightCount: d4.length,
    d4DirectSumTotal: d4.length * 2,
    d4OrthogonalPairsVerified: orthPairs,
    d4EmbeddingDefects: d4Defects,
    h8OrthogonalityMaxErr: maxOrthErr,
    h8SpikePeakBefore: 1.0,
    h8SpikePeakAfter: spikePeakAfter,
    h8SpikeSqReductionFactor: 1.0 / (spikePeakAfter * spikePeakAfter),
    conwaySloaneDefects: csDefects,
    e8K5ShellCardinality: e8ShellCount(5),
    voronoi2BitDefects: v2.defects,
    voronoi3BitDefects: v3.defects,
    voronoi4BitDefects: v4.defects,
    voronoi2BitMeanNormSq: v2.meanNormSq,
    gZ8Analytical: G_Z8_EXACT,
    gE8Analytical: G_E8_EXACT,
    gRatioAnalytical: G_GAIN_RATIO_EXACT,
    gGainDbAnalytical: 10.0 * Math.log10(G_GAIN_RATIO_EXACT),
    gZ8Empirical: gZ8Emp,
    gE8Empirical: gE8Emp,
    gRatioEmpirical: gRatioEmp,
    gGainDbEmpirical: 10.0 * Math.log10(gRatioEmp),
  }
}

// =================================================================================================
// 2. EXACT FRONTIER 7B/8B PARAMETER & VRAM BOUNDS
// =================================================================================================

export interface FrontierModelVramTs {
  readonly modelName: string
  readonly linearWeights: bigint
  readonly totalParams: bigint
  readonly bf16TotalGb: number
  readonly e82BitVoronoiLinearGb: number
  readonly e82BitVoronoiTotalGb: number
  readonly e83BitVoronoiTotalGb: number
  readonly e84BitVoronoiTotalGb: number
  readonly q2kTotalGb: number
  readonly q4kTotalGb: number
}

export function computeFrontierModelVramTs(
  modelName: string,
  layers: bigint,
  d: bigint,
  dFf: bigint,
  nHeads: bigint,
  nKv: bigint,
  vocab: bigint,
  tied: boolean,
): FrontierModelVramTs {
  const dKv = (d * nKv) / nHeads
  const attnPerLayer = 2n * d * d + 2n * d * dKv
  const mlpPerLayer = 3n * d * dFf
  const linearWeights = layers * (attnPerLayer + mlpPerLayer)
  const embedParams = tied ? vocab * d : 2n * vocab * d
  const normParams = layers * 2n * d + d
  const totalParams = linearWeights + embedParams + normParams
  const gb = (linBpw: number, embBpw: number): number =>
    (Number(linearWeights) * (linBpw / 8.0) +
      Number(embedParams) * (embBpw / 8.0) +
      Number(normParams) * 2.0) /
    1e9
  return {
    modelName,
    linearWeights,
    totalParams,
    bf16TotalGb: (Number(totalParams) * 2.0) / 1e9,
    e82BitVoronoiLinearGb: (Number(linearWeights) * (2.25 / 8.0)) / 1e9,
    e82BitVoronoiTotalGb: gb(2.25, 2.25),
    e83BitVoronoiTotalGb: gb(3.25, 3.25),
    e84BitVoronoiTotalGb: gb(4.25, 4.25),
    q2kTotalGb: gb(2.625, 2.625),
    q4kTotalGb: gb(4.5, 4.5),
  }
}

// =================================================================================================
// 3. CALIBRATED FRONTIER 7B/8B OFFLINE QUANTIZATION MIRROR
// =================================================================================================

export interface TsQuantMethodMetrics {
  readonly method: string
  readonly mse: number
  readonly snrDb: number
  readonly cosineSimilarity: number
  readonly relL2Err: number
}

export interface TsOfflineFrontierQuantSummary {
  readonly totalWeightsEvaluated: number
  readonly parsevalRelErr: number
  readonly kurtosisBeforeWht: number
  readonly kurtosisAfterWht: number
  readonly methods: readonly TsQuantMethodMetrics[]
}

const SCR_QLV256 = new Float64Array(256)
const SCR_QLV64 = new Float64Array(64)
const SCR_QINT64 = new Float64Array(64)
const SCR_SUBSC16 = new Float64Array(16)
const SCR_SUBMN16 = new Float64Array(16)

function quantizeGroupIq2Xxs(
  src: Float64Array,
  off: number,
  dst: Float64Array,
  truncBits: number,
): void {
  let ss = 0
  for (let i = 0; i < 256; i++) ss += src[off + i]! ** 2
  const rms = Math.max(Math.sqrt(ss / 256), 1e-12)
  const invRms = 1.0 / rms
  for (let i = 0; i < 256; i++) {
    const x = src[off + i]! * invRms
    let best: number = IQ2_LEVELS[0]
    let bestD = Math.abs(x - best)
    for (let k = 1; k < 4; k++) {
      const lv = IQ2_LEVELS[k]!
      const d = Math.abs(x - lv)
      if (d < bestD) {
        bestD = d
        best = lv
      }
    }
    SCR_QLV256[i] = best
  }
  const sc = optimalF16ScaleF64(src, off, SCR_QLV256, 256, truncBits)
  for (let i = 0; i < 256; i++) dst[i] = SCR_QLV256[i]! * sc
}

function quantizeSuperblockQ2K(
  src: Float64Array,
  off: number,
  dst: Float64Array,
  truncBits: number,
): void {
  let maxSc = 1e-12
  let maxMn = 1e-12
  for (let sub = 0; sub < 16; sub++) {
    let vmin = Infinity
    let vmax = -Infinity
    for (let k = 0; k < 16; k++) {
      const v = src[off + sub * 16 + k]!
      if (v < vmin) vmin = v
      if (v > vmax) vmax = v
    }
    const sc = Math.max(vmax - vmin, 1e-12) / 3.0
    const mn = Math.max(-vmin, 0.0)
    SCR_SUBSC16[sub] = sc
    SCR_SUBMN16[sub] = mn
    if (sc > maxSc) maxSc = sc
    if (mn > maxMn) maxMn = mn
  }
  const d = roundToF16(maxSc / 15.0, truncBits)
  const dmin = roundToF16(maxMn / 15.0, truncBits)
  for (let sub = 0; sub < 16; sub++) {
    const scQ = d > 1e-12 ? Math.min(15, Math.max(0, roundHalfAwayFromZero(SCR_SUBSC16[sub]! / d))) : 0
    const mnQ =
      dmin > 1e-12 ? Math.min(15, Math.max(0, roundHalfAwayFromZero(SCR_SUBMN16[sub]! / dmin))) : 0
    const effD = d * scQ
    const effM = dmin * mnQ
    for (let k = 0; k < 16; k++) {
      const idx = sub * 16 + k
      const q =
        effD > 1e-12
          ? Math.min(3, Math.max(0, roundHalfAwayFromZero((src[off + idx]! + effM) / effD)))
          : 0
      dst[idx] = effD * q - effM
    }
  }
}

function quantizeGroupNf4(
  src: Float64Array,
  off: number,
  clipMult: number | null,
  dst: Float64Array,
  truncBits: number,
): void {
  let baseSc: number
  if (clipMult !== null) {
    let ss = 0
    for (let i = 0; i < 64; i++) ss += src[off + i]! ** 2
    baseSc = Math.max(Math.sqrt(ss / 64), 1e-12) * clipMult
  } else {
    baseSc = 1e-12
    for (let i = 0; i < 64; i++) baseSc = Math.max(baseSc, Math.abs(src[off + i]!))
  }
  const invBaseSc = 1.0 / baseSc
  for (let i = 0; i < 64; i++) {
    const x = src[off + i]! * invBaseSc
    let best: number = NF4_LEVELS[0]
    let bestD = Math.abs(x - best)
    for (let k = 1; k < 16; k++) {
      const lv = NF4_LEVELS[k]!
      const d = Math.abs(x - lv)
      if (d < bestD) {
        bestD = d
        best = lv
      }
    }
    SCR_QLV64[i] = best
  }
  const sc =
    clipMult !== null
      ? optimalF16ScaleF64(src, off, SCR_QLV64, 64, truncBits)
      : roundToF16(baseSc, truncBits)
  for (let i = 0; i < 64; i++) dst[i] = SCR_QLV64[i]! * sc
}

function quantizeGroupQ4K(
  src: Float64Array,
  off: number,
  clipMult: number | null,
  dst: Float64Array,
  truncBits: number,
): void {
  let vminRaw: number
  let vmaxRaw: number
  if (clipMult !== null) {
    let mean = 0
    for (let i = 0; i < 64; i++) mean += src[off + i]!
    mean /= 64
    let vr = 0
    for (let i = 0; i < 64; i++) vr += (src[off + i]! - mean) ** 2
    const sd = Math.max(Math.sqrt(vr / 64), 1e-12)
    vminRaw = mean - clipMult * sd
    vmaxRaw = mean + clipMult * sd
  } else {
    vminRaw = Infinity
    vmaxRaw = -Infinity
    for (let i = 0; i < 64; i++) {
      const v = src[off + i]!
      if (v < vminRaw) vminRaw = v
      if (v > vmaxRaw) vmaxRaw = v
    }
  }
  const stepRaw = Math.max(vmaxRaw - vminRaw, 1e-12) / 15.0
  const invStep = 1.0 / stepRaw
  for (let i = 0; i < 64; i++) {
    SCR_QINT64[i] = Math.min(15, Math.max(0, roundHalfAwayFromZero((src[off + i]! - vminRaw) * invStep)))
  }
  let finalMin: number
  let finalStep: number
  if (clipMult !== null) {
    let sq = 0
    let sq2 = 0
    let sx = 0
    let sqx = 0
    for (let i = 0; i < 64; i++) {
      const q = SCR_QINT64[i]!
      const x = src[off + i]!
      sq += q
      sq2 += q * q
      sx += x
      sqx += q * x
    }
    const det = 64 * sq2 - sq * sq
    if (Math.abs(det) > 1e-18) {
      const optStep = (64 * sqx - sq * sx) / det
      const optMin = (sx - optStep * sq) / 64
      finalMin = roundToF16(optMin, truncBits)
      finalStep = roundToF16(optStep, truncBits)
    } else {
      finalMin = roundToF16(vminRaw, truncBits)
      finalStep = roundToF16(stepRaw, truncBits)
    }
  } else {
    finalMin = roundToF16(vminRaw, truncBits)
    finalStep = roundToF16(stepRaw, truncBits)
  }
  for (let i = 0; i < 64; i++) dst[i] = finalMin + SCR_QINT64[i]! * finalStep
}

// Pre-allocated scratch buffers for zero-allocation hot-loop E8 Voronoi quantization
const SCR_Q0 = new Float64Array(8)
const SCR_Q1 = new Float64Array(8)
const SCR_SH = new Float64Array(8)
const SCR_Y = new Float64Array(8)
const SCR_SC = new Float64Array(8)
const SCR_WRAP = new Float64Array(8)
const SCR_U = new Int32Array(8)
const SCR_DEC = new Float64Array(8)
const SCR_V = new Float64Array(8)
const SCR_Z = new Int32Array(8)
const SCR_QRAW = new Float64Array(64)
const SCR_CAND = new Float64Array(64)
const SCR_BEST = new Float64Array(64)

function quantizeD8Into(x: Float64Array, out: Float64Array): void {
  let sum = 0
  let wk = 0
  let werr = -1.0
  let wdelta = 0.0
  for (let i = 0; i < 8; i++) {
    const xi = x[i]!
    const ri = xi >= 0 ? Math.floor(xi + 0.5) : -Math.floor(-xi + 0.5)
    out[i] = ri
    sum += ri
    const d = xi - ri
    const ad = d < 0 ? -d : d
    if (ad > werr) {
      werr = ad
      wk = i
      wdelta = d
    }
  }
  if ((sum & 1) !== 0) {
    out[wk] = out[wk]! + (wdelta >= 0 ? 1.0 : -1.0)
  }
}

function quantizeE8Into(x: Float64Array, out: Float64Array): void {
  quantizeD8Into(x, SCR_Q0)
  for (let i = 0; i < 8; i++) SCR_SH[i] = x[i]! - 0.5
  quantizeD8Into(SCR_SH, SCR_Q1)
  let d0 = 0
  let d1 = 0
  for (let i = 0; i < 8; i++) {
    const q1i = SCR_Q1[i]! + 0.5
    SCR_Q1[i] = q1i
    const e0 = x[i]! - SCR_Q0[i]!
    const e1 = x[i]! - q1i
    d0 += e0 * e0
    d1 += e1 * e1
  }
  const src = d0 <= d1 ? SCR_Q0 : SCR_Q1
  for (let i = 0; i < 8; i++) out[i] = src[i]!
}

function e8VoronoiEncodeFast(u: Int32Array, bits: number): number {
  const m = 1 << bits
  const mask = m - 1
  const z7 = u[7]!
  const y6 = (u[6]! - z7) >> 1
  const y5 = (u[5]! - z7) >> 1
  const y4 = (u[4]! - z7) >> 1
  const y3 = (u[3]! - z7) >> 1
  const y2 = (u[2]! - z7) >> 1
  const y1 = (u[1]! - z7) >> 1
  const y0 = (u[0]! - z7) >> 1
  const z6 = y6
  const z5 = y5 + z6
  const z4 = y4 + z5
  const z3 = y3 + z4
  const z2 = y2 + z3
  const z1 = y1 + z2
  const z0 = (y0 + z1) >> 1
  SCR_Z[0] = z0
  SCR_Z[1] = z1
  SCR_Z[2] = z2
  SCR_Z[3] = z3
  SCR_Z[4] = z4
  SCR_Z[5] = z5
  SCR_Z[6] = z6
  SCR_Z[7] = z7
  let code = 0
  for (let i = 0; i < 8; i++) {
    const zi = SCR_Z[i]! & mask
    code = (code | (zi << (i * bits))) >>> 0
  }
  return code >>> 0
}

function e8VoronoiDecodeFast(code: number, bits: number, out: Float64Array): void {
  const m = 1 << bits
  const invM = 1.0 / m
  const mask = m - 1
  const z0 = (code >>> (0 * bits)) & mask
  const z1 = (code >>> (1 * bits)) & mask
  const z2 = (code >>> (2 * bits)) & mask
  const z3 = (code >>> (3 * bits)) & mask
  const z4 = (code >>> (4 * bits)) & mask
  const z5 = (code >>> (5 * bits)) & mask
  const z6 = (code >>> (6 * bits)) & mask
  const z7 = (code >>> (7 * bits)) & mask
  const h = 0.5 * z7
  SCR_V[0] = 2 * z0 - z1 + h
  SCR_V[1] = z1 - z2 + h
  SCR_V[2] = z2 - z3 + h
  SCR_V[3] = z3 - z4 + h
  SCR_V[4] = z4 - z5 + h
  SCR_V[5] = z5 - z6 + h
  SCR_V[6] = z6 + h
  SCR_V[7] = h
  for (let i = 0; i < 8; i++) SCR_SC[i] = (SCR_V[i]! - VORONOI_DITHER[i]!) * invM
  quantizeE8Into(SCR_SC, SCR_WRAP)
  for (let i = 0; i < 8; i++) out[i] = SCR_V[i]! - m * SCR_WRAP[i]!
}

function optimalF16ScaleF64(
  src: Float64Array,
  off: number,
  qRaw: Float64Array,
  len: number,
  truncateMantissaBits: number,
): number {
  let dot = 0
  let qq = 0
  for (let i = 0; i < len; i++) {
    const x = src[off + i]!
    const q = qRaw[i]!
    dot += x * q
    qq += q * q
  }
  const alpha = qq > 1e-18 ? dot / qq : 1.0
  return roundToF16(alpha, truncateMantissaBits)
}

function quantizeGroupE8ShellK5(
  src: Float64Array,
  off: number,
  dst: Float64Array,
  truncBits: number,
): void {
  let ss = 0
  for (let i = 0; i < 64; i++) ss += src[off + i]! ** 2
  const rms = Math.max(Math.sqrt(ss / 64), 1e-12)
  const s = rms * 1.12
  const invS = 1.0 / s
  const maxNorm2 = 10.0 + 1e-6
  const rLim = Math.sqrt(10.0)
  for (let b = 0; b < 8; b++) {
    const bo = off + b * 8
    let ynSq = 0
    for (let j = 0; j < 8; j++) {
      const v = src[bo + j]! * invS
      SCR_Y[j] = v
      ynSq += v * v
    }
    quantizeE8Into(SCR_Y, SCR_DEC)
    let n2 = 0
    for (let j = 0; j < 8; j++) n2 += SCR_DEC[j]! * SCR_DEC[j]!
    if (n2 > maxNorm2) {
      const yn = Math.max(Math.sqrt(ynSq), 1e-12)
      let shrink = Math.min(rLim / yn, 0.99)
      while (n2 > maxNorm2 && shrink > 1e-4) {
        const sc = invS * shrink
        for (let j = 0; j < 8; j++) SCR_Y[j] = src[bo + j]! * sc
        quantizeE8Into(SCR_Y, SCR_DEC)
        n2 = 0
        for (let j = 0; j < 8; j++) n2 += SCR_DEC[j]! * SCR_DEC[j]!
        shrink *= 0.92
      }
      if (n2 > maxNorm2) SCR_DEC.fill(0)
    }
    for (let j = 0; j < 8; j++) SCR_QRAW[b * 8 + j] = SCR_DEC[j]!
  }
  const sc = optimalF16ScaleF64(src, off, SCR_QRAW, 64, truncBits)
  for (let i = 0; i < 64; i++) dst[i] = SCR_QRAW[i]! * sc
}

function quantizeGroupE8VoronoiSingle(
  src: Float64Array,
  off: number,
  bits: number,
  scaleMult: number,
  truncBits: number,
  out: Float64Array,
): number {
  let ss = 0
  for (let i = 0; i < 64; i++) ss += src[off + i]! ** 2
  const rms = Math.max(Math.sqrt(ss / 64), 1e-12)
  const invS = 1.0 / (rms * scaleMult)
  const invM = 1.0 / (1 << bits)
  for (let b = 0; b < 8; b++) {
    const bo = off + b * 8
    for (let j = 0; j < 8; j++) SCR_Y[j] = src[bo + j]! * invS
    quantizeE8Into(SCR_Y, SCR_DEC)
    let shrink = 0.96
    for (let iter = 0; iter < 16; iter++) {
      for (let j = 0; j < 8; j++) SCR_SC[j] = (SCR_DEC[j]! - VORONOI_DITHER[j]!) * invM
      quantizeE8Into(SCR_SC, SCR_WRAP)
      let wn2 = 0
      for (let j = 0; j < 8; j++) wn2 += SCR_WRAP[j]! * SCR_WRAP[j]!
      if (wn2 < 1e-9) break
      const factor = invS * shrink
      for (let j = 0; j < 8; j++) SCR_Y[j] = src[bo + j]! * factor
      quantizeE8Into(SCR_Y, SCR_DEC)
      shrink *= 0.90
    }
    for (let j = 0; j < 8; j++) {
      const q2 = SCR_DEC[j]! * 2.0
      SCR_U[j] = q2 >= 0 ? Math.floor(q2 + 0.5) : -Math.floor(-q2 + 0.5)
    }
    const code = e8VoronoiEncodeFast(SCR_U, bits)
    e8VoronoiDecodeFast(code, bits, SCR_DEC)
    for (let j = 0; j < 8; j++) SCR_QRAW[b * 8 + j] = SCR_DEC[j]!
  }
  const sc = optimalF16ScaleF64(src, off, SCR_QRAW, 64, truncBits)
  let err = 0
  for (let i = 0; i < 64; i++) {
    const val = SCR_QRAW[i]! * sc
    out[i] = val
    const d = src[off + i]! - val
    err += d * d
  }
  return err
}

function quantizeGroupE8Voronoi(
  src: Float64Array,
  off: number,
  bits: number,
  dst: Float64Array,
  truncBits: number,
): void {
  const mults = bits === 2 ? [0.88, 1.08, 1.32] : bits === 3 ? [0.58, 0.72] : [0.32, 0.40]
  let bestErr = Infinity
  for (let mIdx = 0; mIdx < mults.length; mIdx++) {
    const err = quantizeGroupE8VoronoiSingle(src, off, bits, mults[mIdx]!, truncBits, SCR_CAND)
    if (err < bestErr) {
      bestErr = err
      SCR_BEST.set(SCR_CAND)
    }
  }
  dst.set(SCR_BEST)
}

const METHOD_NAMES = [
  'iq2_xxs_proxy',
  'q2_k_proxy',
  'q2_k_wht_proxy',
  'e8_2bit_voronoi_wht',
  'e8_2bit_lut_wht',
  'e8_3bit_voronoi_wht',
  'nf4_g64',
  'nf4_wht_clip_g64',
  'q4_k_proxy',
  'q4_k_wht_clip_proxy',
  'e8_4bit_voronoi_wht',
] as const

export function runTsOfflineFrontierQuantization(
  smoke: boolean,
  options?: {
    readonly disableWht?: boolean
    readonly truncateF16MantissaBits?: number
    readonly maxRowsPerTile?: number
  },
): TsOfflineFrontierQuantSummary {
  const rawSpecs: readonly (readonly [number, number, number])[] = smoke
    ? [
        [32, 4096, 101],
        [32, 3584, 307],
      ]
    : [
        [64, 4096, 101],
        [16, 14336, 211],
        [64, 3584, 307],
        [16, 18944, 409],
      ]
  const tileSpecs = rawSpecs.map(([r, c, s]) => [
    options?.maxRowsPerTile ? Math.min(r, options.maxRowsPerTile) : r,
    c,
    s,
  ] as const)

  const nM = METHOD_NAMES.length
  const counts = new Float64Array(nM)
  const errSq = new Float64Array(nM)
  const sigSq = new Float64Array(nM)
  const hatSq = new Float64Array(nM)
  const dots = new Float64Array(nM)

  const addAcc = (idx: number, src: Float64Array, off: number, q: Float64Array, len: number): void => {
    counts[idx] = counts[idx]! + len
    let e = errSq[idx]!
    let s = sigSq[idx]!
    let h = hatSq[idx]!
    let dt = dots[idx]!
    for (let i = 0; i < len; i++) {
      const a = src[off + i]!
      const b = q[i]!
      const d = a - b
      e += d * d
      s += a * a
      h += b * b
      dt += a * b
    }
    errSq[idx] = e
    sigSq[idx] = s
    hatSq[idx] = h
    dots[idx] = dt
  }

  const truncBits = options?.truncateF16MantissaBits ?? 0
  let maxParseval = 0
  let kbSum = 0
  let kaSum = 0
  let totalWeights = 0
  const buf256 = new Float64Array(256)
  const buf64 = new Float64Array(64)

  for (const [rows, cols, seed] of tileSpecs) {
    const w = calibratedFrontierWeights(rows, cols, seed)
    const signs = deterministicRademacher(cols, 4242)
    const wRot = options?.disableWht ? Float64Array.from(w) : hadamard1DForward(w, rows, cols, 64, signs)
    const wRec = options?.disableWht ? Float64Array.from(w) : hadamard1DInverse(wRot, rows, cols, 64, signs)

    let pNum = 0
    let pDen = 0
    for (let i = 0; i < w.length; i++) {
      const d = w[i]! - wRec[i]!
      pNum += d * d
      pDen += w[i]! * w[i]!
    }
    maxParseval = Math.max(maxParseval, Math.sqrt(pNum / Math.max(pDen, 1e-30)))
    kbSum += excessKurtosis(w)
    kaSum += excessKurtosis(wRot)
    totalWeights += rows * cols

    for (let r = 0; r < rows; r++) {
      const rowBase = r * cols
      for (let sb = 0; sb < cols / 256; sb++) {
        const off = rowBase + sb * 256
        quantizeGroupIq2Xxs(w, off, buf256, truncBits)
        addAcc(0, w, off, buf256, 256)
        quantizeSuperblockQ2K(w, off, buf256, truncBits)
        addAcc(1, w, off, buf256, 256)
        quantizeSuperblockQ2K(wRot, off, buf256, truncBits)
        addAcc(2, wRot, off, buf256, 256)
      }
      for (let g = 0; g < cols / 64; g++) {
        const off = rowBase + g * 64
        quantizeGroupE8Voronoi(wRot, off, 2, buf64, truncBits)
        addAcc(3, wRot, off, buf64, 64)
        quantizeGroupE8ShellK5(wRot, off, buf64, truncBits)
        addAcc(4, wRot, off, buf64, 64)
        quantizeGroupE8Voronoi(wRot, off, 3, buf64, truncBits)
        addAcc(5, wRot, off, buf64, 64)
        quantizeGroupNf4(w, off, null, buf64, truncBits)
        addAcc(6, w, off, buf64, 64)
        quantizeGroupNf4(wRot, off, 2.65, buf64, truncBits)
        addAcc(7, wRot, off, buf64, 64)
        quantizeGroupQ4K(w, off, null, buf64, truncBits)
        addAcc(8, w, off, buf64, 64)
        quantizeGroupQ4K(wRot, off, 2.65, buf64, truncBits)
        addAcc(9, wRot, off, buf64, 64)
        quantizeGroupE8Voronoi(wRot, off, 4, buf64, truncBits)
        addAcc(10, wRot, off, buf64, 64)
      }
    }
  }

  const methods: TsQuantMethodMetrics[] = METHOD_NAMES.map((name, idx) => {
    const mse = errSq[idx]! / Math.max(counts[idx]!, 1)
    const snrDb = 10.0 * Math.log10(sigSq[idx]! / Math.max(errSq[idx]!, 1e-30))
    const cosineSimilarity = dots[idx]! / Math.max(Math.sqrt(sigSq[idx]!) * Math.sqrt(hatSq[idx]!), 1e-30)
    const relL2Err = Math.sqrt(errSq[idx]! / Math.max(sigSq[idx]!, 1e-30))
    return { method: name, mse, snrDb, cosineSimilarity, relL2Err }
  })

  return {
    totalWeightsEvaluated: totalWeights,
    parsevalRelErr: maxParseval,
    kurtosisBeforeWht: kbSum / tileSpecs.length,
    kurtosisAfterWht: kaSum / tileSpecs.length,
    methods,
  }
}
