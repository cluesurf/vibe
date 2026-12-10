// =================================================================================================
// Apple Silicon Metal GPU and ARM64 NEON E8 Voronoi LLM Inference Engine: Independent TS Mirror
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// bit-exact algorithmic mirror of `code/compute/physics/e8-metal-neon-llm-engine-rust/src/main.rs`
// including exact IEEE 754 binary16 (FP16) scale quantization, explicit shared-LUT bpw accounting,
// matched +WHT64 + MSE-clipping + L2-optimal group gain scalar baselines, and perturbation knobs
// for genuine non-tautological negative-control mutant testing.

import { createHash } from 'node:crypto'

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19] as const
export const E8_K5_LUT_ENTRIES = 56_881
export const E8_K5_LUT_BITS = E8_K5_LUT_ENTRIES * 64 // 56,881 * 8 bytes * 8 bits = 3,640,384 bits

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

export function sha256HexBytes(data: Uint8Array): string {
  return createHash('sha256').update(data).digest('hex')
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
    return (sign | (q & 0x3ff)) & 0xffff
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

// ============================================================================
// 1. EXACT 240 E8 MINIMAL ROOTS, CONWAY-SLOANE O(8) QUANTIZER & H8/H64 WHT
// ============================================================================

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

export function roundHalfAwayFromZero(x: number): number {
  return x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5)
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

export function maxE8ShellForBits(bits: number): { maxK: number; count: bigint } {
  const budget = 1n << BigInt(8 * bits)
  let k = 0
  let last = 1n
  while (true) {
    const c = e8ShellCount(k + 1)
    if (c <= budget) {
      k++
      last = c
    } else {
      return { maxK: k, count: last }
    }
  }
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

// ============================================================================
// 2. EXACT EFFECTIVE BITS-PER-WEIGHT (BPW) ACCOUNTING (INCL. SHARED LUT & FP16)
// ============================================================================

export interface BpwAccounting {
  readonly method: string
  readonly payloadBpw: number
  readonly scaleMetadataBpw: number
  readonly awqOProjBpw: number
  readonly sharedLutBpw: number
  readonly effectiveBpw: number
}

export function computeEffectiveBpw(
  method: string,
  payloadBits: number,
  groupSize: number,
  asymmetricMinScale: boolean,
  includeAwqGqaOProj: boolean,
  includeSharedLut = false,
  modelLinearWeights = 106_168_320,
  numLayers = 30,
  hiddenSize = 576,
): BpwAccounting {
  const scaleBitsPerGroup = asymmetricMinScale ? 32 : 16
  const scaleMetadataBpw = payloadBits === 16 ? 0 : scaleBitsPerGroup / groupSize
  const awqOProjBpw = includeAwqGqaOProj ? (numLayers * hiddenSize * 16) / modelLinearWeights : 0
  const sharedLutBpw = includeSharedLut ? E8_K5_LUT_BITS / modelLinearWeights : 0
  return {
    method,
    payloadBpw: payloadBits,
    scaleMetadataBpw,
    awqOProjBpw,
    sharedLutBpw,
    effectiveBpw: payloadBits + scaleMetadataBpw + awqOProjBpw + sharedLutBpw,
  }
}

// ============================================================================
// 3. INDEPENDENT E8 ALGEBRA AUDIT & OFFLINE HEAVY-TAIL VERIFICATION (TS)
// ============================================================================

export interface TsE8AlgebraAudit {
  readonly type1IntegerRoots: number
  readonly type2HalfIntegerRoots: number
  readonly totalRoots: number
  readonly allNormSqEq2: boolean
  readonly allInnerProductsInteger: boolean
  readonly packingRadiusSq: number
  readonly h8OrthogonalityMaxErr: number
  readonly h8PeakFlatteningRatio: number
  readonly conwaySloaneDefects: number
  readonly e8K5ShellCardinality: bigint
  readonly voronoi2BitDefects: number
  readonly voronoi3BitDefects: number
  readonly voronoi4BitDefects: number
}

export function runTsE8AlgebraAudit(options?: {
  readonly skipParityFlip?: boolean
  readonly h8ScaleOverride?: number
  readonly voronoiBasisDelta?: number
  readonly voronoiDitherOffset?: number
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

  const h8: number[][] = Array.from({ length: 8 }, () => [0, 0, 0, 0, 0, 0, 0, 0])
  for (let col = 0; col < 8; col++) {
    const e = new Float64Array(8)
    e[col] = 1.0
    fwhtInPlace(e, 0, 8, options?.h8ScaleOverride)
    for (let row = 0; row < 8; row++) h8[row]![col] = e[row]!
  }
  let maxOrthErr = 0
  let maxSqCoord = 0
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let dot = 0
      for (let k = 0; k < 8; k++) dot += h8[k]![i]! * h8[k]![j]!
      maxOrthErr = Math.max(maxOrthErr, Math.abs(dot - (i === j ? 1 : 0)))
      maxSqCoord = Math.max(maxSqCoord, h8[i]![j]! * h8[i]![j]!)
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

  const checkVoronoi = (bits: number): number => {
    let defects = 0
    const maskAll = bits === 4 ? 0xffffffff : ((1 << (8 * bits)) - 1) >>> 0
    for (let step = 0; step < 4096; step++) {
      const raw =
        bits === 2
          ? step * 15
          : bits === 3
            ? step * 4093
            : Math.imul(step, 1_048_573) >>> 0
      const c = (raw & maskAll) >>> 0
      const dec = e8VoronoiDecode(c, bits, {
        basisDelta: options?.voronoiBasisDelta,
        ditherOffset: options?.voronoiDitherOffset,
      })
      const u = dec.map((v) => roundHalfAwayFromZero(v * 2.0))
      if (e8VoronoiEncode(u, bits) !== c) defects++
    }
    return defects
  }

  return {
    type1IntegerRoots: type1,
    type2HalfIntegerRoots: type2,
    totalRoots: roots.length,
    allNormSqEq2: allNorm2,
    allInnerProductsInteger: allIntIp,
    packingRadiusSq: 0.5,
    h8OrthogonalityMaxErr: maxOrthErr,
    h8PeakFlatteningRatio: maxSqCoord,
    conwaySloaneDefects: csDefects,
    e8K5ShellCardinality: e8ShellCount(5),
    voronoi2BitDefects: checkVoronoi(2),
    voronoi3BitDefects: checkVoronoi(3),
    voronoi4BitDefects: checkVoronoi(4),
  }
}

function optimalF16Scale(src: Float64Array, srcOff: number, qRaw: readonly number[], baseScale: number): number {
  let dot = 0
  let qq = 0
  for (let i = 0; i < 64; i++) {
    const x = src[srcOff + i]!
    const q = at(qRaw, i)
    dot += x * q
    qq += q * q
  }
  const alpha = qq > 1e-18 ? dot / qq : 1.0
  return roundToF16(baseScale * alpha)
}

function quantizeGroupIntSymF16(
  src: Float64Array,
  off: number,
  bits: number,
  clipMult: number | null,
  dst: Float64Array,
): void {
  const levels = 1 << bits
  const half = (levels - 1) * 0.5
  let baseStep: number
  if (clipMult !== null) {
    let ss = 0
    for (let i = 0; i < 64; i++) ss += src[off + i]! ** 2
    baseStep = (Math.max(Math.sqrt(ss / 64), 1e-12) * clipMult) / half
  } else {
    let absmax = 1e-12
    for (let i = 0; i < 64; i++) absmax = Math.max(absmax, Math.abs(src[off + i]!))
    baseStep = absmax / half
  }
  const qInt = new Array<number>(64)
  for (let i = 0; i < 64; i++) {
    qInt[i] = Math.min(levels - 1, Math.max(0, roundHalfAwayFromZero(src[off + i]! / baseStep + half))) - half
  }
  const finalStep = clipMult !== null ? optimalF16Scale(src, off, qInt, 1.0) : roundToF16(baseStep)
  for (let i = 0; i < 64; i++) dst[off + i] = qInt[i]! * finalStep
}

function quantizeGroupAsymF16(
  src: Float64Array,
  off: number,
  bits: number,
  clipMult: number | null,
  dst: Float64Array,
): void {
  const maxQ = (1 << bits) - 1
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
  const stepRaw = Math.max(vmaxRaw - vminRaw, 1e-12) / maxQ
  const qInt = new Array<number>(64)
  for (let i = 0; i < 64; i++) {
    qInt[i] = Math.min(maxQ, Math.max(0, roundHalfAwayFromZero((src[off + i]! - vminRaw) / stepRaw)))
  }
  let finalMin: number
  let finalStep: number
  if (clipMult !== null) {
    let sq = 0
    let sq2 = 0
    let sx = 0
    let sqx = 0
    for (let i = 0; i < 64; i++) {
      const q = qInt[i]!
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
      finalMin = roundToF16(optMin)
      finalStep = roundToF16(optStep)
    } else {
      finalMin = roundToF16(vminRaw)
      finalStep = roundToF16(stepRaw)
    }
  } else {
    finalMin = roundToF16(vminRaw)
    finalStep = roundToF16(stepRaw)
  }
  for (let i = 0; i < 64; i++) dst[off + i] = finalMin + qInt[i]! * finalStep
}

function quantizeGroupNf4F16(
  src: Float64Array,
  off: number,
  clipMult: number | null,
  dst: Float64Array,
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
  const qLv = new Array<number>(64)
  for (let i = 0; i < 64; i++) {
    const x = src[off + i]! / baseSc
    let best: number = NF4_LEVELS[0]
    let bestD = Math.abs(x - best)
    for (let k = 1; k < 16; k++) {
      const lv = at(NF4_LEVELS, k)
      const d = Math.abs(x - lv)
      if (d < bestD) {
        bestD = d
        best = lv
      }
    }
    qLv[i] = best
  }
  const finalSc = clipMult !== null ? optimalF16Scale(src, off, qLv, 1.0) : roundToF16(baseSc)
  for (let i = 0; i < 64; i++) dst[off + i] = qLv[i]! * finalSc
}

function quantizeGroupE8ShellF16(
  src: Float64Array,
  off: number,
  maxK: number,
  scaleMult: number,
  dst: Float64Array,
): void {
  let sumSq = 0
  for (let i = 0; i < 64; i++) sumSq += src[off + i]! ** 2
  const rms = Math.max(Math.sqrt(sumSq / 64), 1e-12)
  const s = rms * scaleMult
  const maxNorm2 = 2 * maxK + 1e-6
  const rLim = Math.sqrt(2 * maxK)
  const qRaw = new Array<number>(64)
  for (let b = 0; b < 8; b++) {
    const bo = off + b * 8
    const y = [0, 0, 0, 0, 0, 0, 0, 0]
    for (let j = 0; j < 8; j++) y[j] = src[bo + j]! / s
    let q = quantizeE8(y)
    let n2 = q.reduce((acc, v) => acc + v * v, 0)
    if (n2 > maxNorm2) {
      const yn = Math.max(Math.sqrt(y.reduce((acc, v) => acc + v * v, 0)), 1e-12)
      let shrink = Math.min(rLim / yn, 0.99)
      while (n2 > maxNorm2 && shrink > 1e-4) {
        for (let j = 0; j < 8; j++) y[j] = (src[bo + j]! / s) * shrink
        q = quantizeE8(y)
        n2 = q.reduce((acc, v) => acc + v * v, 0)
        shrink *= 0.92
      }
      if (n2 > maxNorm2) q = [0, 0, 0, 0, 0, 0, 0, 0]
    }
    for (let j = 0; j < 8; j++) qRaw[b * 8 + j] = q[j]!
  }
  const finalSc = optimalF16Scale(src, off, qRaw, 1.0)
  for (let i = 0; i < 64; i++) dst[off + i] = qRaw[i]! * finalSc
}

function quantizeGroupE8VoronoiF16(
  src: Float64Array,
  off: number,
  bits: number,
  scaleMult: number,
  dst: Float64Array,
): void {
  let sumSq = 0
  for (let i = 0; i < 64; i++) sumSq += src[off + i]! ** 2
  const rms = Math.max(Math.sqrt(sumSq / 64), 1e-12)
  const s = rms * scaleMult
  const invM = 1.0 / (1 << bits)
  const qRaw = new Array<number>(64)
  for (let b = 0; b < 8; b++) {
    const bo = off + b * 8
    const y = [0, 0, 0, 0, 0, 0, 0, 0]
    for (let j = 0; j < 8; j++) y[j] = src[bo + j]! / s
    let q = quantizeE8(y)
    let shrink = 0.96
    for (let iter = 0; iter < 16; iter++) {
      const sc = q.map((qj, j) => (qj - at(VORONOI_DITHER, j)) * invM)
      const wrap = quantizeE8(sc)
      if (wrap.reduce((acc, v) => acc + v * v, 0) < 1e-9) break
      for (let j = 0; j < 8; j++) y[j] = (src[bo + j]! / s) * shrink
      q = quantizeE8(y)
      shrink *= 0.90
    }
    const u = q.map((qj) => roundHalfAwayFromZero(qj * 2.0))
    const code = e8VoronoiEncode(u, bits)
    const dec = e8VoronoiDecode(code, bits)
    for (let j = 0; j < 8; j++) qRaw[b * 8 + j] = at(dec, j)
  }
  const finalSc = optimalF16Scale(src, off, qRaw, 1.0)
  for (let i = 0; i < 64; i++) dst[off + i] = qRaw[i]! * finalSc
}

function calibrateScale(
  cal: Float64Array,
  evalFn: (src: Float64Array, off: number, mult: number, dst: Float64Array) => void,
  lo: number,
  hi: number,
  steps: number,
): number {
  const out = new Float64Array(cal.length)
  let bestMult = 0.5 * (lo + hi)
  let bestMse = Infinity
  for (let step = 0; step < steps; step++) {
    const mult = lo + ((hi - lo) * step) / Math.max(steps - 1, 1)
    for (let g = 0; g < cal.length / 64; g++) evalFn(cal, g * 64, mult, out)
    let mse = 0
    for (let i = 0; i < cal.length; i++) mse += (cal[i]! - out[i]!) ** 2
    mse /= cal.length
    if (mse < bestMse) {
      bestMse = mse
      bestMult = mult
    }
  }
  return bestMult
}

export interface TsOfflineHeavyTail {
  readonly parsevalRelErr: number
  readonly kurtosisBeforeWht: number
  readonly kurtosisAfterWht: number
  readonly mseInt2SymRaw: number
  readonly mseAsym2MinMaxRaw: number
  readonly mseInt2SymWhtClip: number
  readonly mseAsym2WhtClip: number
  readonly mseE82BitLut: number
  readonly mseInt3SymRaw: number
  readonly mseAsym3MinMaxRaw: number
  readonly mseInt3SymWhtClip: number
  readonly mseAsym3WhtClip: number
  readonly mseE83BitVoronoi: number
  readonly mseInt4SymRaw: number
  readonly mseNf4Raw: number
  readonly mseAsym4MinMaxRaw: number
  readonly mseInt4SymWhtClip: number
  readonly mseNf4WhtClip: number
  readonly mseAsym4WhtClip: number
  readonly mseE84BitVoronoi: number
}

export function runTsOfflineHeavyTail(options?: {
  readonly disableWht?: boolean
  readonly disableScalarClip?: boolean
}): TsOfflineHeavyTail {
  const cal = deterministicGaussian(4096, 991)
  const k2 = maxE8ShellForBits(2).maxK
  const k3 = maxE8ShellForBits(3).maxK
  const k4 = maxE8ShellForBits(4).maxK
  const centerFor = (k: number) => (Math.sqrt(8) + 1.5) / Math.sqrt(2 * k)

  const multShell2 = calibrateScale(cal, (s, o, m, d) => quantizeGroupE8ShellF16(s, o, k2, m, d), centerFor(k2) * 0.45, centerFor(k2) * 1.675, 36)
  const multVor3 = calibrateScale(cal, (s, o, m, d) => quantizeGroupE8VoronoiF16(s, o, 3, m, d), centerFor(k3) * 0.45, centerFor(k3) * 1.675, 36)
  const multVor4 = calibrateScale(cal, (s, o, m, d) => quantizeGroupE8VoronoiF16(s, o, 4, m, d), centerFor(k4) * 0.45, centerFor(k4) * 1.675, 36)
  const clipI2 = calibrateScale(cal, (s, o, m, d) => quantizeGroupIntSymF16(s, o, 2, m, d), 1.2, 3.6, 25)
  const clipA2 = calibrateScale(cal, (s, o, m, d) => quantizeGroupAsymF16(s, o, 2, m, d), 1.2, 3.6, 25)
  const clipI3 = calibrateScale(cal, (s, o, m, d) => quantizeGroupIntSymF16(s, o, 3, m, d), 1.2, 3.6, 25)
  const clipA3 = calibrateScale(cal, (s, o, m, d) => quantizeGroupAsymF16(s, o, 3, m, d), 1.2, 3.6, 25)
  const clipI4 = calibrateScale(cal, (s, o, m, d) => quantizeGroupIntSymF16(s, o, 4, m, d), 1.2, 3.6, 25)
  const clipA4 = calibrateScale(cal, (s, o, m, d) => quantizeGroupAsymF16(s, o, 4, m, d), 1.2, 3.6, 25)
  const clipNf4 = calibrateScale(cal, (s, o, m, d) => quantizeGroupNf4F16(s, o, m, d), 1.6, 3.8, 23)

  const rows = 128
  const cols = 256
  const n = rows * cols
  const signsC = deterministicRademacher(cols, 919)
  const w = deterministicGaussian(n, 313)
  for (let i = 0; i < n; i++) {
    let v = w[i]! * 0.04
    if (i % 67 === 0) v *= 8.0
    w[i] = v
  }
  const kb = excessKurtosis(w)
  const rot = options?.disableWht ? Float64Array.from(w) : hadamard1DForward(w, rows, cols, 64, signsC)
  const ka = excessKurtosis(rot)
  let e0 = 0
  let e1 = 0
  for (let i = 0; i < n; i++) {
    e0 += w[i]! * w[i]!
    e1 += rot[i]! * rot[i]!
  }
  const parsevalRelErr = Math.abs(e0 - e1) / e0

  const wf = new Float64Array(n)
  for (let i = 0; i < n; i++) wf[i] = Math.fround(w[i]!)
  const wfRot = options?.disableWht ? Float64Array.from(wf) : hadamard1DForward(wf, rows, cols, 64, signsC)
  const noClip = options?.disableScalarClip ?? false

  const evalMethod = (useWht: boolean, fn: (src: Float64Array, off: number, dst: Float64Array) => void): number => {
    const activeWht = useWht && !options?.disableWht
    const src = activeWht ? wfRot : wf
    const q = new Float64Array(n)
    for (let off = 0; off < n; off += 64) fn(src, off, q)
    const rec = activeWht ? hadamard1DInverse(q, rows, cols, 64, signsC) : q
    let sse = 0
    for (let i = 0; i < n; i++) sse += (wf[i]! - rec[i]!) ** 2
    return sse / n
  }

  return {
    parsevalRelErr,
    kurtosisBeforeWht: kb,
    kurtosisAfterWht: ka,
    mseInt2SymRaw: evalMethod(false, (s, o, d) => quantizeGroupIntSymF16(s, o, 2, null, d)),
    mseAsym2MinMaxRaw: evalMethod(false, (s, o, d) => quantizeGroupAsymF16(s, o, 2, null, d)),
    mseInt2SymWhtClip: evalMethod(true, (s, o, d) => quantizeGroupIntSymF16(s, o, 2, noClip ? null : clipI2, d)),
    mseAsym2WhtClip: evalMethod(true, (s, o, d) => quantizeGroupAsymF16(s, o, 2, noClip ? null : clipA2, d)),
    mseE82BitLut: evalMethod(true, (s, o, d) => quantizeGroupE8ShellF16(s, o, k2, multShell2, d)),
    mseInt3SymRaw: evalMethod(false, (s, o, d) => quantizeGroupIntSymF16(s, o, 3, null, d)),
    mseAsym3MinMaxRaw: evalMethod(false, (s, o, d) => quantizeGroupAsymF16(s, o, 3, null, d)),
    mseInt3SymWhtClip: evalMethod(true, (s, o, d) => quantizeGroupIntSymF16(s, o, 3, noClip ? null : clipI3, d)),
    mseAsym3WhtClip: evalMethod(true, (s, o, d) => quantizeGroupAsymF16(s, o, 3, noClip ? null : clipA3, d)),
    mseE83BitVoronoi: evalMethod(true, (s, o, d) => quantizeGroupE8VoronoiF16(s, o, 3, multVor3, d)),
    mseInt4SymRaw: evalMethod(false, (s, o, d) => quantizeGroupIntSymF16(s, o, 4, null, d)),
    mseNf4Raw: evalMethod(false, (s, o, d) => quantizeGroupNf4F16(s, o, null, d)),
    mseAsym4MinMaxRaw: evalMethod(false, (s, o, d) => quantizeGroupAsymF16(s, o, 4, null, d)),
    mseInt4SymWhtClip: evalMethod(true, (s, o, d) => quantizeGroupIntSymF16(s, o, 4, noClip ? null : clipI4, d)),
    mseNf4WhtClip: evalMethod(true, (s, o, d) => quantizeGroupNf4F16(s, o, noClip ? null : clipNf4, d)),
    mseAsym4WhtClip: evalMethod(true, (s, o, d) => quantizeGroupAsymF16(s, o, 4, noClip ? null : clipA4, d)),
    mseE84BitVoronoi: evalMethod(true, (s, o, d) => quantizeGroupE8VoronoiF16(s, o, 4, multVor4, d)),
  }
}
