// =================================================================================================
// Apple Silicon Metal GPU and ARM64 NEON E8 Voronoi LLM Inference Engine — Independent TS Mirror
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// bit-exact algorithmic mirror of `code/compute/physics/e8-metal-neon-llm-engine-rust/src/main.rs`
// for independent verification of:
//   1. Exact 240 minimal E8 roots (112 Type I + 128 Type II), norm^2 = 2, even-lattice inner products.
//   2. Exact Conway-Sloane O(8) nearest-point E8 quantizer vs brute-force over origin + 240 roots.
//   3. Exact H8 and H64 Walsh-Hadamard orthogonality, Parseval energy conservation, and 1/8 peak flattening.
//   4. Exact E8 / 2^b E8 Voronoi bijections (b = 2, 3, 4) and E8 K=5 spherical-shell cardinality (56,881).
//   5. Exact effective bits-per-weight (bpw) accounting with zero hidden metadata overhead.
//   6. Deterministic heavy-tail [128 x 256] matrix quantization parity (< 1e-6 vs Rust JSON).

import { createHash } from 'node:crypto'

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19] as const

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
  // Type I: 112 integer roots (±1, ±1, 0^6) -> doubled (±2, ±2, 0^6)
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
  // Type II: 128 half-integer roots (±1/2)^8 with even number of minus signs -> doubled (±1)^8
  for (let mask = 0; mask < 256; mask++) {
    if (popcount32(mask) % 2 === 0) {
      const v: number[] = []
      for (let k = 0; k < 8; k++) {
        v.push(((mask >>> k) & 1) === 1 ? -1 : 1)
      }
      roots.push(v)
    }
  }
  return roots
}

export function roundHalfAwayFromZero(x: number): number {
  return x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5)
}

export function fwhtInPlace(buf: Float64Array, offset: number, len: number): void {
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
  const inv = 1.0 / Math.sqrt(len)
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
    for (let c = 0; c < cols; c++) {
      out[base + c] = out[base + c]! * signsC[c]!
    }
    for (let b = 0; b < cols / block; b++) {
      fwhtInPlace(out, base + b * block, block)
    }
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
    for (let b = 0; b < cols / block; b++) {
      fwhtInPlace(out, base + b * block, block)
    }
    for (let c = 0; c < cols; c++) {
      out[base + c] = out[base + c]! * signsC[c]!
    }
  }
  return out
}

export function quantizeD8(x: readonly number[]): number[] {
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
  if ((sum & 1) !== 0) {
    f[wk] = f[wk]! + (wdelta >= 0 ? 1.0 : -1.0)
  }
  return f
}

export function quantizeE8(x: readonly number[]): number[] {
  const q0 = quantizeD8(x)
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
  const q1 = quantizeD8(shifted).map((v) => v + 0.5)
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

export function e8FromCoords(z: readonly number[]): number[] {
  const h = 0.5 * at(z, 7)
  return [
    2 * at(z, 0) - at(z, 1) + h,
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

export function e8VoronoiDecode(code: number, bits: number): number[] {
  const m = 1 << bits
  const invM = 1.0 / m
  const mask = m - 1
  const z: number[] = []
  for (let i = 0; i < 8; i++) {
    z.push((code >>> (i * bits)) & mask)
  }
  const v = e8FromCoords(z)
  const scaled = v.map((vi, idx) => (vi - at(VORONOI_DITHER, idx)) * invM)
  const q = quantizeE8(scaled)
  return v.map((vi, idx) => vi - m * at(q, idx))
}

// ============================================================================
// 2. EXACT EFFECTIVE BITS-PER-WEIGHT (BPW) ACCOUNTING (ZERO HIDDEN OVERHEAD)
// ============================================================================

export interface BpwAccounting {
  readonly method: string
  readonly payloadBpw: number
  readonly scaleMetadataBpw: number
  readonly awqOProjBpw: number
  readonly effectiveBpw: number
}

export function computeEffectiveBpw(
  method: string,
  payloadBits: number,
  groupSize: number,
  asymmetricMinScale: boolean,
  includeAwqGqaOProj: boolean,
  modelLinearWeights = 106_168_320,
  numLayers = 30,
  hiddenSize = 576,
): BpwAccounting {
  const scaleBitsPerGroup = asymmetricMinScale ? 32 : 16
  const scaleMetadataBpw = payloadBits === 16 ? 0 : scaleBitsPerGroup / groupSize
  const awqOProjBpw = includeAwqGqaOProj ? (numLayers * hiddenSize * 16) / modelLinearWeights : 0
  return {
    method,
    payloadBpw: payloadBits,
    scaleMetadataBpw,
    awqOProjBpw,
    effectiveBpw: payloadBits + scaleMetadataBpw + awqOProjBpw,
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

export function runTsE8AlgebraAudit(): TsE8AlgebraAudit {
  const roots = generateE8RootsDoubled()
  const type1 = roots.filter((r) => at(r, 0) % 2 === 0).length
  const type2 = roots.filter((r) => at(r, 0) % 2 !== 0).length
  let allNorm2 = true
  let allIntIp = true
  for (const r of roots) {
    const n2 = r.reduce((s, x) => s + x * x, 0)
    if (n2 !== 8) allNorm2 = false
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

  // H8 orthogonality & worst-case 1/8 peak coordinate flattening
  const h8: number[][] = Array.from({ length: 8 }, () => [0, 0, 0, 0, 0, 0, 0, 0])
  for (let col = 0; col < 8; col++) {
    const e = new Float64Array(8)
    e[col] = 1.0
    fwhtInPlace(e, 0, 8)
    for (let row = 0; row < 8; row++) {
      h8[row]![col] = e[row]!
    }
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

  // Conway-Sloane vs brute-force over origin + 240 roots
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
    const q = quantizeE8(x)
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
      const dec = e8VoronoiDecode(c, bits)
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

function applyOptimalGain(src: Float64Array, srcOff: number, dst: Float64Array, dstOff: number, len: number): void {
  let dot = 0
  let qq = 0
  for (let i = 0; i < len; i++) {
    const x = src[srcOff + i]!
    const q = dst[dstOff + i]!
    dot += x * q
    qq += q * q
  }
  if (qq > 1e-18) {
    const alpha = dot / qq
    for (let i = 0; i < len; i++) dst[dstOff + i] = dst[dstOff + i]! * alpha
  }
}

function quantizeGroupIntSym(src: Float64Array, off: number, bits: number, dst: Float64Array): void {
  let absmax = 1e-12
  for (let i = 0; i < 64; i++) absmax = Math.max(absmax, Math.abs(src[off + i]!))
  const levels = 1 << bits
  const half = (levels - 1) * 0.5
  const step = absmax / half
  for (let i = 0; i < 64; i++) {
    const q = Math.min(levels - 1, Math.max(0, roundHalfAwayFromZero(src[off + i]! / step + half))) - half
    dst[off + i] = q * step
  }
}

function quantizeGroupIntAsym(src: Float64Array, off: number, bits: number, dst: Float64Array): void {
  let vmin = Infinity
  let vmax = -Infinity
  for (let i = 0; i < 64; i++) {
    const v = src[off + i]!
    if (v < vmin) vmin = v
    if (v > vmax) vmax = v
  }
  const span = Math.max(vmax - vmin, 1e-12)
  const maxQ = (1 << bits) - 1
  const step = span / maxQ
  for (let i = 0; i < 64; i++) {
    const q = Math.min(maxQ, Math.max(0, roundHalfAwayFromZero((src[off + i]! - vmin) / step)))
    dst[off + i] = vmin + q * step
  }
}

function quantizeGroupNf4(src: Float64Array, off: number, dst: Float64Array): void {
  let absmax = 1e-12
  for (let i = 0; i < 64; i++) absmax = Math.max(absmax, Math.abs(src[off + i]!))
  for (let i = 0; i < 64; i++) {
    const x = src[off + i]! / absmax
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
    dst[off + i] = best * absmax
  }
}

function quantizeGroupE8Shell(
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
    for (let j = 0; j < 8; j++) dst[bo + j] = q[j]! * s
  }
  applyOptimalGain(src, off, dst, off, 64)
}

function quantizeGroupE8Voronoi(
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
    for (let j = 0; j < 8; j++) dst[bo + j] = at(dec, j) * s
  }
  applyOptimalGain(src, off, dst, off, 64)
}

function calibrateE8Scale(voronoi: boolean, bits: number, maxK: number): number {
  const cal = deterministicGaussian(4096, 991)
  const out = new Float64Array(4096)
  const rLim = Math.sqrt(2 * maxK)
  const center = (Math.sqrt(8) + 1.5) / rLim
  let bestMult = center
  let bestMse = Infinity
  for (let step = 0; step < 36; step++) {
    const mult = center * (0.45 + 0.035 * step)
    for (let g = 0; g < 64; g++) {
      if (voronoi) {
        quantizeGroupE8Voronoi(cal, g * 64, bits, mult, out)
      } else {
        quantizeGroupE8Shell(cal, g * 64, maxK, mult, out)
      }
    }
    let mse = 0
    for (let i = 0; i < 4096; i++) mse += (cal[i]! - out[i]!) ** 2
    mse /= 4096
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
  readonly mseInt2Sym: number
  readonly mseQ2kAsym: number
  readonly mseE8Shell2Bit: number
  readonly mseInt3Sym: number
  readonly mseQ3kAsym: number
  readonly mseE8Voronoi3Bit: number
  readonly mseInt4Sym: number
  readonly mseQ4kmAsym: number
  readonly mseNf4: number
  readonly mseE8Voronoi4Bit: number
}

export function runTsOfflineHeavyTail(): TsOfflineHeavyTail {
  const k2 = maxE8ShellForBits(2).maxK
  const k3 = maxE8ShellForBits(3).maxK
  const k4 = maxE8ShellForBits(4).maxK
  const multShell2 = calibrateE8Scale(false, 2, k2)
  const multVor3 = calibrateE8Scale(true, 3, k3)
  const multVor4 = calibrateE8Scale(true, 4, k4)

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
  const rot = hadamard1DForward(w, rows, cols, 64, signsC)
  const ka = excessKurtosis(rot)
  let e0 = 0
  let e1 = 0
  for (let i = 0; i < n; i++) {
    e0 += w[i]! * w[i]!
    e1 += rot[i]! * rot[i]!
  }
  const parsevalRelErr = Math.abs(e0 - e1) / e0

  // Match Rust f32 rounding on input matrix
  const wf = new Float64Array(n)
  for (let i = 0; i < n; i++) wf[i] = Math.fround(w[i]!)
  const wfRot = hadamard1DForward(wf, rows, cols, 64, signsC)

  const evalMethod = (useWht: boolean, fn: (src: Float64Array, off: number, dst: Float64Array) => void): number => {
    const src = useWht ? wfRot : wf
    const q = new Float64Array(n)
    for (let off = 0; off < n; off += 64) fn(src, off, q)
    const rec = useWht ? hadamard1DInverse(q, rows, cols, 64, signsC) : q
    let sse = 0
    for (let i = 0; i < n; i++) sse += (wf[i]! - rec[i]!) ** 2
    return sse / n
  }

  return {
    parsevalRelErr,
    kurtosisBeforeWht: kb,
    kurtosisAfterWht: ka,
    mseInt2Sym: evalMethod(false, (s, o, d) => quantizeGroupIntSym(s, o, 2, d)),
    mseQ2kAsym: evalMethod(false, (s, o, d) => quantizeGroupIntAsym(s, o, 2, d)),
    mseE8Shell2Bit: evalMethod(true, (s, o, d) => quantizeGroupE8Shell(s, o, k2, multShell2, d)),
    mseInt3Sym: evalMethod(false, (s, o, d) => quantizeGroupIntSym(s, o, 3, d)),
    mseQ3kAsym: evalMethod(false, (s, o, d) => quantizeGroupIntAsym(s, o, 3, d)),
    mseE8Voronoi3Bit: evalMethod(true, (s, o, d) => quantizeGroupE8Voronoi(s, o, 3, multVor3, d)),
    mseInt4Sym: evalMethod(false, (s, o, d) => quantizeGroupIntSym(s, o, 4, d)),
    mseQ4kmAsym: evalMethod(false, (s, o, d) => quantizeGroupIntAsym(s, o, 4, d)),
    mseNf4: evalMethod(false, (s, o, d) => quantizeGroupNf4(s, o, d)),
    mseE8Voronoi4Bit: evalMethod(true, (s, o, d) => quantizeGroupE8Voronoi(s, o, 4, multVor4, d)),
  }
}
